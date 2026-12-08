-- Preserve the optional publication choice alongside the existing participation record.
alter table public.consent_records
  add column if not exists publication_consent boolean;
grant update (publication_consent) on public.consent_records to service_role;

create or replace function public.record_online_consent_with_publication(
  p_participant_id uuid,
  p_decision text,
  p_document_version text,
  p_information_ms bigint,
  p_consent_ms bigint,
  p_publication_consent boolean
) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  perform public.record_online_consent(
    p_participant_id, p_decision, p_document_version, p_information_ms, p_consent_ms
  );
  update public.consent_records
  set publication_consent = case when p_decision = 'accepted' then p_publication_consent else null end
  where participant_id = p_participant_id;
end;
$$;

revoke all on function public.record_online_consent_with_publication(uuid,text,text,bigint,bigint,boolean)
  from public, anon, authenticated;
grant execute on function public.record_online_consent_with_publication(uuid,text,text,bigint,bigint,boolean)
  to service_role;
