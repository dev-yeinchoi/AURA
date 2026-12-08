"use client";

import { useState } from "react";

type Props = { documentVersion: string };

export default function OnlineConsent({ documentVersion }: Props) {
  const [enteredAt] = useState(() => Date.now());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [declined, setDeclined] = useState(false);
  const [publicationConsent, setPublicationConsent] = useState<boolean | null>(null);

  if (declined) return <main className="workspace panel document"><h1>참여가 종료되었습니다.</h1><p>참여하지 않기로 선택하셨습니다.</p></main>;

  const documentUrl = (kind: "information" | "consent") =>
    `/api/study-document/${kind}?version=${encodeURIComponent(documentVersion)}`;

  const submit = async (decision: "accepted" | "declined") => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/pilot/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision, documentVersion, informationMs: 0,
          consentMs: Math.min(14_400_000, Date.now() - enteredAt),
          publicationConsent: decision === "accepted" ? publicationConsent : null,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "선택을 저장하지 못했습니다.");
      if (decision === "declined") setDeclined(true);
      else window.location.assign("/study");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "선택을 저장하지 못했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return <main className="workspace panel document consent-entry">
    <p className="eyebrow">STEP 01</p>
    <h1>연구 참여 동의</h1>
    <p>연구 목적, 진행 절차, 개인정보 처리와 참여 중단 방법은 아래 문서에서 확인할 수 있습니다.</p>
    <div className="consent-links">
      <a href={documentUrl("information")} target="_blank" rel="noreferrer">연구대상자를 위한 설명문 보기</a>
      <a href={documentUrl("consent")} target="_blank" rel="noreferrer">연구 참여 동의서 보기</a>
    </div>
    <p className="muted">참여는 자발적이며, 동의하지 않아도 불이익이 없습니다. 궁금한 점은 진행자에게 문의할 수 있습니다.</p>
    <h2>연구 참여 의사 선택</h2>
    {error && <p className="error" role="alert">{error}</p>}
    <div className="consent-actions">
      <button disabled={saving} onClick={() => void submit("accepted")}>{saving ? "저장 중…" : "동의합니다. (연구 참여)"}</button>
      <button className="secondary" disabled={saving} onClick={() => void submit("declined")}>동의하지 않습니다. (즉시 연구 종료)</button>
    </div>
    <fieldset className="panel consent publication-consent">
      <legend>익명화된 연구자료의 학술적 공개에 관한 동의 (선택)</legend>
      <p>개인을 식별할 수 없도록 익명화한 연구자료가 학술연구 및 연구 결과의 재현성 확보를 위해 공개 데이터 저장소에 등록될 수 있습니다.</p>
      <p>해당 항목에 동의하지 않더라도 연구 참여 및 참여 보상에는 전혀 영향을 미치지 않습니다.</p>
      <label><input type="radio" name="publication-consent" checked={publicationConsent === true} onChange={() => setPublicationConsent(true)} />동의합니다.</label>
      <label><input type="radio" name="publication-consent" checked={publicationConsent === false} onChange={() => setPublicationConsent(false)} />동의하지 않습니다.</label>
    </fieldset>
  </main>;
}
