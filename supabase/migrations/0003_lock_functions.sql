-- Trigger functions run on their own; nobody needs to call them directly.
revoke execute on function public.handle_new_user(), public.fill_request_name(), public.fill_chat_name(),
  public.apply_score_report(), public.fill_alert_name(), public.advance_winner() from public, anon, authenticated;
-- Rule helpers are only used by signed-in people's rules.
revoke execute on function public.is_admin(), public.coach_school(), public.can_report(text) from public, anon;
grant execute on function public.is_admin(), public.coach_school(), public.can_report(text) to authenticated;
