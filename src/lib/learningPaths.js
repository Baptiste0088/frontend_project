export function learningPathKey(path) {
  if (!path?.trade_id) return '';
  return [path.occupation_id || '', path.level_id || '', path.trade_id].join(':');
}

export function enrollmentLearningPaths(enrollment) {
  if (enrollment?.learning_paths?.length) return enrollment.learning_paths;
  const trades = enrollment?.trades?.length ? enrollment.trades
    : enrollment?.trade_ids?.length ? enrollment.trade_ids.map(id => ({ id }))
    : enrollment?.trade_id ? [{ id: enrollment.trade_id, name: enrollment.trade_name, code: enrollment.trade_code }] : [];
  return trades.map(trade => ({
    occupation_id: enrollment.occupation_id, occupation_name: enrollment.occupation_name, occupation_code: enrollment.occupation_code,
    level_id: enrollment.level_id, level_name: enrollment.level_name, level_code: enrollment.level_code,
    trade_id: trade.id, trade_name: trade.name, trade_code: trade.code,
  }));
}

// A practice can open in a different tab after the learner switches paths.
// Treat both the link and stored preferences as hints within this enrollment.
export function preferredLearningPath(paths, requestedTrade) {
  const savedKey = localStorage.getItem('gcaSelectedLearningPath');
  const savedTrade = localStorage.getItem('gcaSelectedTrade');
  const remembered = paths.find(path => learningPathKey(path) === savedKey)
    || paths.find(path => path.trade_id === savedTrade);
  if (requestedTrade && requestedTrade !== remembered?.trade_id) {
    return paths.find(path => path.trade_id === requestedTrade) || remembered || paths[0];
  }
  return remembered || paths[0];
}
