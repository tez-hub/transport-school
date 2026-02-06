exports.promptTemplates = {
  admin: {
    generate_quiz: (input) => `Create a multiple-choice quiz on: ${input}`,
    lesson_plan: (input) => `Create a detailed lesson plan for teaching: ${input}`,
    explain_concept: (input) => `Explain this topic to students: ${input}`,
    child_progress_tips: (input) => `Give suggestions to help a child struggling with: ${input}`,
    generate_assignment: (input) => `Generate a class assignment based on the topic: ${input}`,
    suggest_activities: (input) => `Suggest interactive classroom activities for teaching: ${input}`,
    parent_communication: (input) => `Draft a short message to inform parents about: ${input}`,
    exam_revision_guide: (input) => `Create a revision guide for students on: ${input}`,
    study_tips: (input) => `Give study tips for understanding: ${input}`,
    practice_questions: (input) => `Give some practice questions on: ${input}`,
    summarize_notes: (input) => `Summarize this topic into short notes: ${input}`,
  },
  teacher: {
    generate_quiz: (input) => `Create a multiple-choice quiz on: ${input}`,
    lesson_plan: (input) => `Create a detailed lesson plan for teaching: ${input}`,
    explain_concept: (input) => `Explain this topic to students: ${input}`,
    child_progress_tips: (input) => `Give suggestions to help a child struggling with: ${input}`,
    generate_assignment: (input) => `Generate a class assignment based on the topic: ${input}`,
    suggest_activities: (input) => `Suggest interactive classroom activities for teaching: ${input}`,
    parent_communication: (input) => `Draft a short message to inform parents about: ${input}`,
    exam_revision_guide: (input) => `Create a revision guide for students on: ${input}`,
    study_tips: (input) => `Give study tips for understanding: ${input}`,
    practice_questions: (input) => `Give some practice questions on: ${input}`,
    summarize_notes: (input) => `Summarize this topic into short notes: ${input}`,
  },

  parent: {
    child_progress_tips: (input) => `Give suggestions to help a child struggling with: ${input}`,
    education_summary: (input) => `Summarize this education concept for parents: ${input}`,
    explain_homework: (input) => `Explain how to solve this problem: ${input}`,
    simplify_topic: (input) => `Simplify and explain this topic: ${input}`,
    support_learning: (input) => `How can I support my child's learning at home for: ${input}`,
    talk_to_teacher: (input) => `What should I ask the teacher regarding: ${input}`,
    study_tips: (input) => `Give study tips for understanding: ${input}`,
    practice_questions: (input) => `Give some practice questions on: ${input}`,
    summarize_notes: (input) => `Summarize this topic into short notes: ${input}`,
    prepare_for_test: (input) => `How should I prepare for a test on: ${input}`,
  },
  
  student: {
    explain_homework: (input) => `Explain how to solve this problem: ${input}`,
    simplify_topic: (input) => `Simplify and explain this topic: ${input}`,
    study_tips: (input) => `Give study tips for understanding: ${input}`,
    practice_questions: (input) => `Give some practice questions on: ${input}`,
    summarize_notes: (input) => `Summarize this topic into short notes: ${input}`,
    prepare_for_test: (input) => `How should I prepare for a test on: ${input}`,
  }
};
  