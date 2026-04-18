-- Fix infinite recursion in users RLS policy
-- The "Teachers can view their students" policy queries the users table
-- while being evaluated on the users table, causing infinite recursion.

-- Drop the recursive policy
drop policy if exists "Teachers can view their students" on public.users;

-- Recreate using auth.jwt() metadata instead of querying the users table
create policy "Teachers can view their students"
  on public.users for select
  using (
    (auth.jwt() ->> 'role') = 'teacher'
    and public.users.teacher_id = auth.uid()
  );
