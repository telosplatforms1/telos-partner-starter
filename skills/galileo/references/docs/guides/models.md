<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Models

One catalogue for chat, embeddings, and transcription. Explore supported models, compare their capabilities, and get Telos pricing through a public API.

Source: [/docs/models](https://app.telosplatforms.com/docs/models).

## Browse the catalogue

GET /v1/catalog is public and requires no API key. Each model includes shared capabilities and specifications, and a providers array with each available provider’s price. The default request includes every published workload type.

cURLTypeScript

```curl
curl "https://app.telosplatforms.com/v1/catalog"
```

```typescript
const response = await fetch("https://app.telosplatforms.com/v1/catalog");
if (!response.ok) throw new Error(await response.text());

const { data: models } = await response.json();
console.log(models);
```

[Inference API reference](https://app.telosplatforms.com/developers/reference/inference)

## Query parameters

Use query parameters to narrow the catalogue. Different filters combine with AND. Provider, input modality, and output modality lists match any supplied value; capabilities and supported parameters must match every supplied value. All filters apply before pagination. Unknown filter values return 422.

| Parameter             | Example                                   | Behavior                                                                             |
| --------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| q                     | q=embedding                               | Case-insensitive search across ID, name, and description.                            |
| provider              | provider=openai,deepinfra                 | Matches either provider.                                                             |
| capability            | capability=chat                           | Requires every capability requested.                                                 |
| output\_modalities    | output\_modalities=text,embeddings or all | Matches either output modality; all skips modality filtering.                        |
| input\_modalities     | input\_modalities=text,image              | Matches any requested input modality.                                                |
| min\_context\_length  | min\_context\_length=32000                | Minimum verified context in tokens (positive integer); unknown lengths are excluded. |
| supported\_parameters | supported\_parameters=max\_tokens         | Requires every parameter requested.                                                  |
| sort                  | sort=newest                               | Use id, context-high-to-low, or newest.                                              |
| offset and limit      | offset=0\&limit=100                       | Limit defaults to 100 and is capped at 500.                                          |

## output\_modalities

Filter by the type of output you need. A comma-separated list matches any listed modality. Omit this parameter or use all to include every published model. Text output includes both chat and transcription; add capability=chat when you only want chat models.

cURL

```curl
# Embedding models
curl "https://app.telosplatforms.com/v1/catalog?output_modalities=embeddings"

# Chat models with text output
curl "https://app.telosplatforms.com/v1/catalog?output_modalities=text&capability=chat"

# All published models
curl "https://app.telosplatforms.com/v1/catalog?output_modalities=all"
```

| Value              | Meaning                                                                           |
| ------------------ | --------------------------------------------------------------------------------- |
| text               | Models that return text, including chat and transcription.                        |
| embeddings         | Models that return embedding vectors.                                             |
| image, audio, file | Accepted output filters; results are empty when no published model supports them. |
| all                | Every output type. Use alone, without other values.                               |

## Supported parameters

The supported\_parameters array describes the canonical model. Endpoint-specific request constraints are checked when an inference provider is selected. Multiple comma-separated filter values require a model to support all of them; an unknown parameter name returns a 422 validation error.

cURL

```curl
# Models that support an output limit parameter
curl "https://app.telosplatforms.com/v1/catalog?supported_parameters=max_tokens&capability=chat"

# Inspect the exact parameter names for one model
curl "https://app.telosplatforms.com/v1/catalog/qwen3-embedding-8b"
```

| Parameter               | What it controls                 | Published integrations             |
| ----------------------- | -------------------------------- | ---------------------------------- |
| max\_tokens             | Maximum generated output tokens. | DeepInfra and Baseten chat models. |
| max\_completion\_tokens | Maximum generated output tokens. | OpenAI chat models.                |

## sort

Sorting happens after filtering and before pagination. Models with equal values are ordered by ID so that results remain stable within the same catalogue version.

cURL

```curl
curl "https://app.telosplatforms.com/v1/catalog?capability=chat&sort=context-high-to-low"
```

| Value               | Order                                                                    |
| ------------------- | ------------------------------------------------------------------------ |
| id                  | Catalogue ID, ascending. This is the default.                            |
| context-high-to-low | Largest known context window first. Unknown context lengths appear last. |

## Single model lookup

GET /v1/catalog/{id} returns the same model object as the list endpoint, wrapped in data with catalog\_version. Follow links.details to preserve URL encoding, or pass the exact Telos ID from a list response. Unknown IDs return 404 with model\_not\_found; aliases are not resolved.

cURL

```curl
curl "https://app.telosplatforms.com/v1/catalog/qwen3-embedding-8b"
```

## API response schema

List responses contain a data array, total\_count before pagination, links.next, and catalog\_version. This example searches the canonical model ID shown in the response. Null values mean unknown facts. The model fields cover the information available from OpenRouter, retaining the Telos response structure. The reference documents the complete response schema; nullable fields prevent a fully populated success example for this record. Read the API for current metadata and prices. Follow links.next until it is null. A filter with no matches returns 200 with an empty data array.

cURL

```curl
curl "https://app.telosplatforms.com/v1/catalog?q=qwen3-embedding-8b&limit=1"
```

Note: API follow-up: optional metadata

GET /v1/catalog and GET /v1/catalog/{model\_id} still return null for unknown optional model facts, provider limits, reasoning, and token prices; pagination returns links.next as null on the last page. A future contract could omit absent optional facts and the final next link. That requires response serialization, nullable versus optional OpenAPI fields, client pagination handling, generated clients, and regression tests to change together. No database migration is needed. Until then, clients must accept null as unknown.

## Pagination

Requests start at offset=0 with limit=100. The maximum limit is 500. total\_count counts all matching models before pagination. Follow links.next until it is null; the relative URL preserves your filters and sorting. Both endpoints allow 120 requests per minute per client IP.

TypeScript

```typescript
const origin = "https://app.telosplatforms.com";
let next: string | null = "/v1/catalog?limit=100";

while (next) {
  const response = await fetch(new URL(next, origin));
  if (!response.ok) throw new Error(await response.text());
  const page = await response.json();
  for (const model of page.data) {
    console.log(model.id, model.providers.map((offer) => [offer.provider, offer.pricing]));
  }
  next = page.links.next;
}
```

## Model object

Use these fields to build model selectors and comparisons. Each distinct model variant has one stable ID, with provider IDs and prices in providers\[]. Optional values remain null when they are unknown.

| Field                 | Type           | Meaning                                                                                                                          |
| --------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| id                    | string         | Stable canonical model ID used for lookup and public model selection.                                                            |
| name                  | string         | Model display name.                                                                                                              |
| providers             | object\[]      | Provider binding IDs, provider model IDs, and current prices.                                                                    |
| knowledge\_cutoff     | string \| null | Published cutoff; preserves YYYY, YYYY-MM, or YYYY-MM-DD precision.                                                              |
| description           | string \| null | Reviewed model description.                                                                                                      |
| architecture          | object         | Input/output modalities and context length.                                                                                      |
| capabilities          | string\[]      | Verified workload capabilities, such as chat or embeddings.                                                                      |
| supported\_parameters | string\[]      | Verified request parameters supported by the integration.                                                                        |
| output\_limit         | object \| null | Published model output ceiling. A provider endpoint may impose a lower request limit.                                            |
| reasoning             | object \| null | Available reasoning efforts and the default effort.                                                                              |
| default\_parameters   | object \| null | Published model sampling defaults in Telos parameter names. Do not establish parameter support or override application settings. |
| links.details         | string         | Relative URL for the existing model detail endpoint.                                                                             |
| providers\[].pricing  | object         | Shared customer prices for the model and endpoint, or an explicit unknown-pricing status.                                        |

## Architecture

architecture describes the model’s input and output types. context\_length is the verified context window in tokens. tokenizer is a published tokenizer identifier or family; instruct\_type is the published instruction format. Both remain null without evidence. output\_limit separately describes the model’s verified maximum generated output; a selected provider endpoint may impose a lower limit.

JSON

```json
{
  "input_modalities": ["text"],
  "output_modalities": ["embeddings"],
  "context_length": 32768
}
```

## Pricing

Every providers\[] entry for the same model and endpoint exposes the same customer pricing in USD. The customer billing basis is the lowest complete available provider quote for the same usage, with the Telos markup applied once. The customer price is independent of which provider serves the request. Decimal rates are strings to preserve precision. rates contains the currently effective reference quotes. When selection is minimum\_provider\_quote, quote\_group identifies each provider’s cards: resolve conditions and calculate a complete bill within each group, then take the lowest applicable group total. Calculate each group using only its own components. Each component declares its meter, unit, quantity divisor, USD rate, and attributes. Conditions select SKUs, prompt thresholds, cache lifetimes, quality, resolution, service tiers, and UTC windows. A component costs quantity / divisor × rate. Multipliers are included in the published rate. A component omits rate when minimum charges or quantity rounding prevent a reliable quote. Other component prices remain available, including explicit zero rates. A card-level minimum charge affects every component. An unpriced status means no component can be quoted. summary derives scalar token prices from these current public rates. Prices include the Telos margin exactly once. Operational schemas are discovered separately through GET /v1/jobs/operations?model=\<binding\_id>. A missing rate or null summary never means free; only an explicit zero rate means zero cost for that component. The illustration below shows one price component, not a complete API response. Read the API for current rates.

JSON

```json
{
  "meter": "tokens",
  "unit": "tokens",
  "divisor": "1",
  "rate": "0.000000012",
  "attributes": {
    "direction": "input",
    "cache": "none"
  }
}
```

| Field                                                   | Meaning                                                                                                                                                                  |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| meter, unit                                             | Tokens, characters, images, requests, megapixels, duration in seconds, frames, frame units, image units, or megapixel-seconds.                                           |
| divisor, rate                                           | USD rate per divisor units. A divisor of 1000000 expresses a million tokens; 60 seconds expresses a minute.                                                              |
| selection, rates\[].quote\_group                        | minimum\_provider\_quote selects the lowest complete bill across quote groups. Multiple cards in a group describe that provider’s conditional rates.                     |
| summary.unit                                            | Always per\_token; currency comes from pricing.currency.                                                                                                                 |
| summary.prompt, summary.completion                      | Nullable decimal strings for input and output prices per token.                                                                                                          |
| summary.input\_cache\_read, summary.input\_cache\_write | Nullable decimal strings for cached input read and write prices per token. Explicit zero is preserved.                                                                   |
| attributes                                              | Direction, modality, cache read/write, or other quantity attributes.                                                                                                     |
| conditions                                              | Required usage evidence for a rate or component. Numeric predicates use gte, gt, lte, lt; equality and membership use eq and in. UTC windows use start and end in HH:MM. |

Note: Pricing status

unpriced and provider\_reported mean a fixed catalogue quote is unavailable; they do not mean free usage. Rates already include the Telos inference markup, which defaults to 20%. Explicit zero rates mean free pricing. Provider-reported costs determine upstream spend; they do not override a known shared customer quote. Missing quantities or conditions remain unpriced. When no catalog quote exists, the provider-reported or unpriced billing policy still applies. No OpenRouter fee is added to these prices. Workspace own-key inference is excluded from prepaid debits. Billing applies per-call rounding and any configured unpriced-call minimum. Credit purchase fees are separate.

## Catalogue availability

Published canonical models have at least one visible provider offer whose endpoint is available. Unknown pricing does not hide an offer. Deprecated models remain discoverable and callable while their endpoint is available; retired or unavailable offers are excluded. Unreviewed model metadata remains unknown. Metadata comes from the versioned catalog, so catalog\_version identifies the returned snapshot.

Note: Canonical ID migration

Use the canonical id from GET /v1/catalog for detail lookup and public model selection. Old provider binding IDs remain execution and billing identifiers and are rejected as public chat model IDs with invalid\_model\_id. Chat uses the explicit or configured provider; exceeding its endpoint output limit returns HTTP 422 with endpoint\_output\_limit\_exceeded.

[Chat routing guide](../developers/chat.md#model-resolution)
