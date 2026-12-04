// A vote is -1, 0 or 1. Voting the same way a second time takes the vote back.
export const applyVote = (post, value) => {
  const myVote = post.myVote === value ? 0 : value
  return { ...post, myVote, score: post.score - post.myVote + myVote }
}
