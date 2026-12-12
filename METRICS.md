# Product metrics

## North Star metric

**Qualified optimization reports created per week** is the North Star metric. A qualified report is a completed report from a workload with meaningful recurring API spend and enough volume to justify a model, cache, batch, routing, or committed-capacity review. This is more aligned with Meterline's lead-generation goal than daily active users: most people should use a cost audit occasionally, not every day.

## Three input metrics

1. **Workload completion rate:** percentage of visitors who complete at least one valid workload and reach the results page. This identifies friction in token estimation and form design.
2. **Qualified spend share:** percentage of completed reports whose current monthly spend exceeds the minimum threshold agreed with Meterline sales. This distinguishes high-intent buyers from hobby use.
3. **Report-to-conversation rate:** percentage of qualified reports that lead to a voluntarily booked conversation or an explicit request for contact. This measures whether the result creates enough trust and urgency.

## What to instrument first

Track privacy-conscious events: `landing_view`, `workload_started`, `intake_ai_requested`, `intake_ai_failed`, `workload_line_added`, `workload_validated`, `report_created`, `report_shared`, `lead_submitted`, and `call_requested`. Include an anonymous report ID, provider/model IDs, task type, volume band, and savings band; do not log email addresses, raw prompts, or company names in analytics. Record AI latency and failure status separately from cost-engine outcomes.

## Decision thresholds

After the first 100 completed reports, inspect the funnel manually. If fewer than 30% of visitors reach a report, simplify token inputs and improve the natural-language extraction. If many reports are completed but few are qualified, adjust the acquisition audience and landing copy rather than pushing more email capture. If qualified users do not share reports or request a conversation, interview them about trust, accuracy, and the assumptions. If model recommendations are repeatedly rejected in evaluation, pause savings claims and improve task-specific tier evidence before scaling distribution.
