-- Allow new learning lesson activity types in founder_journal
alter table public.founder_journal drop constraint if exists founder_journal_activity_type_check;

alter table public.founder_journal add constraint founder_journal_activity_type_check
  check (activity_type in (
    'pivot_game', 'user_interview', 'first_10',
    'dollar_question', 'crash_test', 'feedback_loop',
    'lesson_html', 'lesson_css', 'lesson_javascript',
    'lesson_responsive', 'lesson_deployment', 'lesson_quiz'
  ));
