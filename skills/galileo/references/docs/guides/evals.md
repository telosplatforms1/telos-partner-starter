<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Evals

Measure models, routing sets, and your own app’s outputs. Run public benchmarks in Platform, reproduce them with your own tools, or score your own content with typed questions.

Source: [/docs/evals](https://app.telosplatforms.com/docs/evals).

## Choose how to evaluate

Telos offers three ways to evaluate. Public benchmarks use the same fixed questions everywhere, so scores from Platform and from your own tools can be compared. Typed evaluations score content you supply against questions you write.

| Goal                                                | Use                                           | Who can use it                     |
| --------------------------------------------------- | --------------------------------------------- | ---------------------------------- |
| Compare routing sets and models before you pick one | Platform → Benchmarks                         | Workspace admins                   |
| Run the same benchmarks in your own pipeline        | GET /v1/benchmarks with lm-evaluation-harness | Developer key with inference:write |
| Grade, classify, or rate your own app’s outputs     | POST /v1/evaluations                          | Developer key with inference:write |
| See published scores for catalogue models           | Benchmarks page                               | Anyone                             |

[Open Platform benchmarks](https://app.telosplatforms.com/platform/benchmarks)[Published benchmark scores](https://app.telosplatforms.com/models/benchmarks)

## Benchmark suites

Each suite is a pinned set of public questions scored with lm-evaluation-harness 0.4.12. The cases never change within a suite, so you can compare results across models, routing sets, and dates.

| Suite ID     | Benchmark                             | Cases | Metric                       |
| ------------ | ------------------------------------- | ----- | ---------------------------- |
| ifeval-541   | IFEval: instruction following         | 541   | Prompt-level strict accuracy |
| mmlu-pro-420 | MMLU-Pro: knowledge across 14 domains | 420   | Macro accuracy               |
| gsm8k-200    | GSM8K: grade-school math              | 200   | Strict exact match           |

Note: Run a smaller sample first

Set a sample percent from 1 to 100 for a cheaper run. Smaller samples are contained in larger ones, so their results stay comparable.

## Run benchmarks in Platform

Workspace admins can score routing sets and models without writing code. Every run is metered like any other request, so Telos shows the most it can cost before it starts.

- Choose what to score: open Platform → Benchmarks and select the routing sets and models to compare, the suites, and the sample percent.
- Review the estimate: Telos shows an upper bound on cost for each run. Nothing runs until you confirm it.
- Follow the runs: cancel a run that is still going, or retry a failed one. A retry can cost up to the same confirmed amount again.
- Compare results: completed runs appear side by side, so you can choose a routing set or model with evidence.

[Open Platform benchmarks](https://app.telosplatforms.com/platform/benchmarks)

## Run the suites with your own tools

GET /v1/benchmarks lists the suites. Add suite\_id to get the exact cases: samples is the {task: \[indices]} file lm-evaluation-harness reads as --samples, and doc\_hashes are the values it logs with --log\_samples, so you can confirm you ran the same questions Telos scores. Add percent to get a smaller sample.

Shell

```shell
# Save the pinned cases for one suite.
curl --fail-with-body "https://app.telosplatforms.com/v1/benchmarks?suite_id=gsm8k-200" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  | python3 -c "import json, sys; json.dump(json.load(sys.stdin)['samples'], open('samples.json', 'w'))"

# Score a routing set on exactly those cases.
OPENAI_API_KEY="$TELOS_API_KEY" lm_eval \
  --model local-chat-completions \
  --model_args model=route:warp,base_url=https://app.telosplatforms.com/v1/chat/completions,num_concurrent=1 \
  --tasks gsm8k \
  --apply_chat_template \
  --fewshot_as_multiturn \
  --samples samples.json \
  --log_samples \
  --output_path results
```

- Replace route:warp with one of your company’s routing sets, or with a model ID from GET /v1/models to score one model.
- Chat completions count toward your key’s model request limit (20 per minute before your first payment), so keep num\_concurrent at 1.
- Check that the doc\_hash values in your logged samples match doc\_hashes from the API.

[Inference API harness settings](inference-api.md#harnesses)

## Score your own outputs with typed questions

POST /v1/evaluations answers named questions about a state you send: a support reply, a generated document, a conversation, or any JSON. Each question returns a typed answer with probabilities, so you can set thresholds and flag low-confidence results for review.

cURL

```curl
curl --fail-with-body https://app.telosplatforms.com/v1/evaluations \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "typesafe.jev-1-13-0",
    "state": {
      "customer": "I was charged twice for my last invoice.",
      "reply": "Sorry about that. I refunded the duplicate charge; it will appear in 3 to 5 business days."
    },
    "questions": {
      "resolved": {"type": "noul", "instructions": "Does the reply resolve the customer'"'"'s issue?"},
      "tone": {
        "type": "choice",
        "instructions": "What is the tone of the reply?",
        "criteria": {
          "empathetic": "Acknowledges the problem and apologizes",
          "neutral": "States facts without emotion",
          "dismissive": "Ignores or minimizes the problem"
        }
      },
      "quality": {
        "type": "score",
        "instructions": "Rate the overall quality of the reply.",
        "criteria": ["Unhelpful or wrong", "Partly helpful", "Helpful and complete"]
      }
    }
  }'
```

- Set model to a published TypeSafe catalogue ID, such as typesafe.jev-1-13-0. Chat, streaming, and tool-generation models are not accepted here.
- Answers come back under the same names as your questions, with token usage for the request.
- A request can hold 64k tokens in total, with at most 32k for the state plus the longest question. Each request counts toward your key’s model request limits.
- Add external\_user\_id to attribute the request to one of your app users in the key’s workspace.

| Type   | Ask it for                                    | Answer fields                                                                    |
| ------ | --------------------------------------------- | -------------------------------------------------------------------------------- |
| noul   | A yes/no or true/false judgment               | noul: probability of yes, from 0 to 1                                            |
| choice | One label from named alternatives in criteria | choice, confidence, and probabilities for every label                            |
| score  | A rating on an ordered rubric in criteria     | score (probability-weighted rubric level), confidence, legend, and probabilities |

[Inference API reference](https://app.telosplatforms.com/developers/reference/inference)[Find TypeSafe models in the catalogue](models.md)
