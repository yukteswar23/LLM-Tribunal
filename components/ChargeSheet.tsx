import { chargeSheet } from "@/lib/cases/trb-js-001";

export function ChargeSheet({
  defaultOpen = false,
}: {
  defaultOpen?: boolean;
}) {
  return (
    <details className="charge-sheet" open={defaultOpen}>
      <summary>Review the agreed charge sheet</summary>
      <div className="charge-grid">
        <section>
          <span className="eyebrow">Defendant</span>
          <p>{chargeSheet.defendant}</p>
        </section>
        <section>
          <span className="eyebrow">Act under judgment</span>
          <p>{chargeSheet.act}</p>
        </section>
        <section className="wide">
          <span className="eyebrow">Evidence boundary</span>
          <p>
            {chargeSheet.source}. {chargeSheet.judgmentType}
          </p>
        </section>
      </div>
      <div className="record-columns">
        <section>
          <h3>Agreed facts</h3>
          <ol>
            {chargeSheet.agreedFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ol>
        </section>
        <section>
          <h3>Open questions</h3>
          <ol>
            {chargeSheet.openQuestions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </section>
      </div>
    </details>
  );
}
