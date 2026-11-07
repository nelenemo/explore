import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '../constants/theme';
import { useRatings } from '../context/RatingsContext';
import { useAuth } from '../hooks/useAuth';
import { api, ApiError, type ApiComment, type RatingSummary } from '../services/api';
import StarRating from './StarRating';

export const MAX_COMMENT_LENGTH = 500;

interface ReviewsSectionProps {
  destinationId: string;
}

type LoadState = 'loading' | 'error' | 'ready';

const SESSION_EXPIRED = 'Your session has expired. Please sign in again.';

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function ReviewsSection({ destinationId }: ReviewsSectionProps) {
  const navigation = useNavigation();
  const { status, user, token, signOut } = useAuth();
  const { setSummary: publishSummary } = useRatings();

  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [loadError, setLoadError] = useState('');
  const [summary, setSummary] = useState<RatingSummary>({ average: 0, count: 0 });
  const [mine, setMine] = useState<number | null>(null);
  const [comments, setComments] = useState<ApiComment[]>([]);

  const [ratingBusy, setRatingBusy] = useState(false);
  const [ratingError, setRatingError] = useState<string | null>(null);

  const [draft, setDraft] = useState('');
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [reloadCount, setReloadCount] = useState(0);
  const retry = useCallback(() => {
    setLoadState('loading');
    setReloadCount((count) => count + 1);
  }, []);

  // Wait for the session to be restored so "your rating" is known before we show the stars.
  const authReady = status !== 'loading';

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    (async () => {
      try {
        const [rating, list] = await Promise.all([api.rating(destinationId, token), api.comments(destinationId)]);
        if (cancelled) return;
        setSummary({ average: rating.average, count: rating.count });
        setMine(rating.mine);
        setComments(list.comments);
        setLoadState('ready');
      } catch (error) {
        if (cancelled) return;
        setLoadError(error instanceof Error ? error.message : 'Could not load reviews.');
        setLoadState('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [destinationId, token, authReady, reloadCount]);

  const goToSignIn = () => navigation.navigate('Auth');

  /** Returns true when the error was an expired session, which also signs the user out. */
  const handleExpired = async (error: unknown): Promise<boolean> => {
    if (error instanceof ApiError && error.status === 401) {
      await signOut();
      return true;
    }
    return false;
  };

  const rate = async (rating: number) => {
    if (!token || ratingBusy) return;
    setRatingBusy(true);
    setRatingError(null);
    try {
      const result = await api.setRating(destinationId, rating, token);
      setSummary({ average: result.average, count: result.count });
      setMine(result.mine);
      publishSummary(destinationId, { average: result.average, count: result.count });
    } catch (error) {
      setRatingError(
        (await handleExpired(error))
          ? SESSION_EXPIRED
          : error instanceof Error
            ? error.message
            : 'Could not save your rating.',
      );
    } finally {
      setRatingBusy(false);
    }
  };

  const trimmed = draft.trim();
  const canPost = trimmed.length > 0 && !posting;

  const post = async () => {
    if (!token || !canPost) return;
    setPosting(true);
    setPostError(null);
    try {
      const { comment } = await api.addComment(destinationId, trimmed, token);
      setComments((current) => [comment, ...current]);
      setDraft('');
    } catch (error) {
      setPostError(
        (await handleExpired(error))
          ? SESSION_EXPIRED
          : error instanceof Error
            ? error.message
            : 'Could not post your comment.',
      );
    } finally {
      setPosting(false);
    }
  };

  const remove = async (commentId: string) => {
    if (!token) return;
    setDeleteError(null);
    try {
      await api.deleteComment(commentId, token);
      setComments((current) => current.filter((comment) => comment.id !== commentId));
      setConfirmDeleteId(null);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        // Already gone (e.g. deleted elsewhere): just drop it from the list.
        setComments((current) => current.filter((comment) => comment.id !== commentId));
        setConfirmDeleteId(null);
        return;
      }
      setDeleteError(
        (await handleExpired(error))
          ? SESSION_EXPIRED
          : error instanceof Error
            ? error.message
            : 'Could not delete the comment.',
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Ratings & comments</Text>

      {loadState === 'loading' && (
        <View style={styles.centered} accessibilityLabel="Loading ratings and comments">
          <ActivityIndicator color={colors.primary} />
        </View>
      )}

      {loadState === 'error' && (
        <View style={styles.errorBox} accessibilityRole="alert">
          <Ionicons name="cloud-offline-outline" size={20} color={colors.danger} />
          <Text style={styles.errorText}>{loadError}</Text>
          <Pressable accessibilityRole="button" onPress={retry} style={styles.linkButton}>
            <Text style={styles.linkText}>Try again</Text>
          </Pressable>
        </View>
      )}

      {loadState === 'ready' && (
        <>
          <View style={styles.summaryRow}>
            <Text style={styles.average}>{summary.count > 0 ? summary.average.toFixed(1) : '–'}</Text>
            <View style={styles.summaryDetail}>
              <StarRating value={summary.average} size={20} />
              <Text style={styles.muted}>
                {summary.count === 0
                  ? 'No ratings yet'
                  : `${summary.count} ${summary.count === 1 ? 'rating' : 'ratings'}`}
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            {user ? (
              <>
                <Text style={styles.cardTitle}>{mine ? 'Your rating' : 'Rate this place'}</Text>
                <StarRating value={mine ?? 0} size={30} onChange={rate} disabled={ratingBusy} />
                {ratingError && (
                  <Text accessibilityRole="alert" style={styles.inlineError}>
                    {ratingError}
                  </Text>
                )}
              </>
            ) : (
              <SignInPrompt text="Sign in to rate this place." onPress={goToSignIn} />
            )}
          </View>

          <Text style={styles.cardTitle}>
            Comments {comments.length > 0 ? `(${comments.length})` : ''}
          </Text>

          {user ? (
            <View style={styles.composer}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Share your experience…"
                placeholderTextColor={colors.textMuted}
                accessibilityLabel="Write a comment"
                multiline
                maxLength={MAX_COMMENT_LENGTH}
                style={styles.input}
              />
              <View style={styles.composerFooter}>
                <Text style={styles.counter}>
                  {draft.length}/{MAX_COMMENT_LENGTH}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !canPost, busy: posting }}
                  disabled={!canPost}
                  onPress={post}
                  style={({ pressed }) => [
                    styles.postButton,
                    !canPost && styles.postButtonDisabled,
                    pressed && styles.pressed,
                  ]}
                >
                  {posting ? (
                    <ActivityIndicator color={colors.white} />
                  ) : (
                    <Text style={styles.postButtonText}>Post</Text>
                  )}
                </Pressable>
              </View>
              {postError && (
                <Text accessibilityRole="alert" style={styles.inlineError}>
                  {postError}
                </Text>
              )}
            </View>
          ) : (
            <View style={styles.card}>
              <SignInPrompt text="Sign in to leave a comment." onPress={goToSignIn} />
            </View>
          )}

          {deleteError && (
            <Text accessibilityRole="alert" style={styles.inlineError}>
              {deleteError}
            </Text>
          )}

          {comments.length === 0 ? (
            <Text style={styles.muted}>No comments yet. Be the first to share your experience.</Text>
          ) : (
            comments.map((comment) => {
              const isMine = comment.author.id === user?.id;
              return (
                <View key={comment.id} style={styles.comment}>
                  <View style={styles.commentHeader}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{comment.author.name.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={styles.commentMeta}>
                      <Text style={styles.author} numberOfLines={1}>
                        {comment.author.name}
                      </Text>
                      <Text style={styles.date}>{formatDate(comment.createdAt)}</Text>
                    </View>
                    {isMine &&
                      (confirmDeleteId === comment.id ? (
                        <View style={styles.confirmRow}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Confirm delete comment"
                            onPress={() => remove(comment.id)}
                            style={styles.linkButton}
                          >
                            <Text style={[styles.linkText, { color: colors.danger }]}>Delete</Text>
                          </Pressable>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Cancel delete"
                            onPress={() => setConfirmDeleteId(null)}
                            style={styles.linkButton}
                          >
                            <Text style={styles.linkText}>Cancel</Text>
                          </Pressable>
                        </View>
                      ) : (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Delete my comment"
                          onPress={() => setConfirmDeleteId(comment.id)}
                          style={styles.iconButton}
                        >
                          <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                        </Pressable>
                      ))}
                  </View>
                  <Text style={styles.commentText}>{comment.text}</Text>
                </View>
              );
            })
          )}
        </>
      )}
    </View>
  );
}

function SignInPrompt({ text, onPress }: { text: string; onPress: () => void }) {
  return (
    <View style={styles.prompt}>
      <Text style={styles.muted}>{text}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sign in"
        onPress={onPress}
        style={({ pressed }) => [styles.signInButton, pressed && styles.pressed]}
      >
        <Text style={styles.signInText}>Sign in</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md, marginTop: spacing.xl },
  sectionTitle: { ...typography.title, color: colors.text },
  centered: { paddingVertical: spacing.xl, alignItems: 'center' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  average: { fontSize: 44, fontWeight: '700', color: colors.text },
  summaryDetail: { gap: spacing.xs },
  muted: { ...typography.subhead, color: colors.textSecondary, fontWeight: '400' },
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { ...typography.headline, color: colors.text },
  prompt: { gap: spacing.sm, alignItems: 'flex-start' },
  signInButton: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  signInText: { ...typography.subhead, color: colors.white, fontWeight: '700' },
  composer: { gap: spacing.sm },
  input: {
    minHeight: 96,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    textAlignVertical: 'top',
    outlineWidth: 0,
    outlineColor: 'transparent',
  },
  composerFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  counter: { ...typography.caption, color: colors.textMuted },
  postButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: 88,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  postButtonDisabled: { backgroundColor: colors.textMuted },
  postButtonText: { ...typography.subhead, color: colors.white, fontWeight: '700' },
  pressed: { opacity: 0.85 },
  comment: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  commentHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  avatarText: { ...typography.subhead, color: colors.primaryDark, fontWeight: '700' },
  commentMeta: { flex: 1 },
  author: { ...typography.subhead, color: colors.text, fontWeight: '700' },
  date: { ...typography.caption, color: colors.textMuted, fontWeight: '400' },
  commentText: { ...typography.body, color: colors.text },
  confirmRow: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  linkButton: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', paddingHorizontal: spacing.sm },
  linkText: { ...typography.subhead, color: colors.primary, fontWeight: '700' },
  errorBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  errorText: { ...typography.subhead, color: colors.danger, flex: 1, minWidth: 180 },
  inlineError: { ...typography.caption, color: colors.danger },
});
