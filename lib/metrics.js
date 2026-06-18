import {
  NEGATIVE_ATTENTION,
  NEGATIVE_SOLUTION,
  NEGATIVE_TIME,
  POSITIVE_ATTENTION,
  POSITIVE_SOLUTION,
  POSITIVE_TIME,
  QUESTIONS,
} from "./surveyOptions";

export function calculateMetrics(rows) {
  const total = rows.length;
  const averageSatisfaction = total
    ? rows.reduce((sum, row) => sum + Number(row.general_satisfaction), 0) / total
    : 0;
  const positiveCount = rows.filter(isPositiveResponse).length;
  const solvedCount = rows.filter((row) => POSITIVE_SOLUTION.has(row.solution_effectiveness)).length;
  const commentsCount = rows.filter((row) => row.additional_comment?.trim()).length;
  const negativeCount = rows.filter(isNegativeResponse).length;

  return {
    total,
    averageSatisfaction,
    positivePercentage: total ? (positiveCount / total) * 100 : 0,
    solvedPercentage: total ? (solvedCount / total) * 100 : 0,
    commentsCount,
    negativeCount,
  };
}

export function getChartData(rows) {
  return QUESTIONS.map((question) => {
    const counts = Object.fromEntries(question.options.map((option) => [option, 0]));
    rows.forEach((row) => {
      const value = question.key === "general_satisfaction" ? String(row[question.key]) : row[question.key];
      counts[value] = (counts[value] || 0) + 1;
    });
    return {
      key: question.key,
      title: question.title,
      data: question.options.map((option) => ({ label: option, value: counts[option] || 0 })),
    };
  });
}

export function isPositiveResponse(row) {
  return (
    POSITIVE_ATTENTION.has(row.attention_professionalism) &&
    POSITIVE_TIME.has(row.response_time_punctuality) &&
    POSITIVE_SOLUTION.has(row.solution_effectiveness) &&
    Number(row.general_satisfaction) >= 4
  );
}

export function isNegativeResponse(row) {
  return (
    NEGATIVE_ATTENTION.has(row.attention_professionalism) ||
    NEGATIVE_TIME.has(row.response_time_punctuality) ||
    NEGATIVE_SOLUTION.has(row.solution_effectiveness) ||
    Number(row.general_satisfaction) <= 2
  );
}
