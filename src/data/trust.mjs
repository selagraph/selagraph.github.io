// Trust and provenance: signed content provenance manifests, the Extension 7
// security layer and the release supply chain.
//
// The engine-side notes are selagraph/selagraph-rs docs/trust.md,
// docs/distribution.md and docs/accessibility.md; the specification is
// Extension 7 and the security guide is G9. src/pages/trust.astro renders this
// module; tools.astro renders the distribution block from it.

import { document } from "./specifications.mjs";

export const TRUST = {
  route: "/trust/",
  title: "Trust and provenance",
  kicker: "Security · provenance",
  description:
    "Selagraph trust and provenance: signed content provenance manifests aligned with NISO TRACE and C2PA-style credentials (selagraph provenance create|verify), the Extension 7 security layer, the manifest compatibility mapping and its limits, and the release supply chain (SBOM, Sigstore signatures, checksums, install channels).",
  lede:
    "Build documents are verifiable records: selagraph provenance emits a signed manifest with the source's canonical hash, the clause and component hashes, the projection hash, the engine version and an optional AI-use disclosure. Extension 7 adds classification, protected content and chain anchors; releases carry checksums, Sigstore bundles and CycloneDX SBOMs.",

  docs: {
    trustHref: "https://github.com/selagraph/selagraph-rs/blob/main/docs/trust.md",
    distributionHref:
      "https://github.com/selagraph/selagraph-rs/blob/main/docs/distribution.md",
    accessibilityHref:
      "https://github.com/selagraph/selagraph-rs/blob/main/docs/accessibility.md",
    interopHref: "https://github.com/selagraph/selagraph-rs/blob/main/docs/interop.md",
    integrityHref:
      "https://github.com/selagraph/selagraph-rs/blob/main/THREAT-MODEL.md",
  },

  manifest: {
    heading: "What a provenance manifest is",
    body:
      "A provenance manifest is a signed JSON record emitted with a built document or projection. Its schema is https://www.selagraph.org/ns/provenance/manifest/v1 and its kind selagraph.provenance.manifest, manifest_version 1.0.",
    fields: [
      { key: "source", what: "The source PID (urn:selagraph:document:sha3-256:<hex>), the SHA3-256 hash of the canonical serialization of the document graph, the canonical form (graph), an optional declared identifier and the path." },
      { key: "components", what: "Every node of the graph carrying an id (clauses, sections, tables, figures, …) and the document root: its identifier, path (document.#scope), type value and the SHA3-256 digest of its canonical node serialization." },
      { key: "projection", what: "The target, media type, byte length and SHA3-256 hash of the projection bytes." },
      { key: "generated", what: "The RFC 3339 UTC timestamp (explicit --timestamp for reproducible builds) and the engine name and version." },
      { key: "ai_disclosure", what: "Optional: used, models, purpose and human_reviewed. It is covered by the signature and absent when not declared." },
      { key: "signature", what: "ML-DSA through the Extension 7 crypto boundary: algorithm, key_id (the SHA3-256 fingerprint of the public key) and value, over the manifest's canonical JSON (sorted members at every depth, signature member excluded). Absent when unsigned." },
      { key: "compatibility", what: "The machine-readable mapping to the NISO TRACE Minimum Provenance Payload and C2PA-style content credentials." },
    ],
  },

  commands: {
    heading: "Commands and API",
    cli: [
      "selagraph provenance create <file> --target <t> [--out <projection>] [--manifest <file>] [--sign-key <file>] [--ai-used] [--ai-model <name>]... [--ai-purpose <text>] [--human-reviewed]",
      "selagraph provenance verify <manifest.json> [--projection <file>] [--document <file>] [--public-key <file>]",
      "selagraph project --target <t> --provenance <manifest.json> [--sign-key <file>] <file>",
    ],
    verify:
      "selagraph provenance verify re-checks the manifest shape, the projection and source hashes and the signature, and prints {valid, signature_verified, checks} where each check names what it verified: manifest_shape, projection_hash, source_hash, signature_present and signature. The command exits 1 when any check fails; without --public-key the hashes are checked and signature_verified is null.",
    api:
      "In Rust the same verification is verify_manifest(&manifest_json, &VerifyOptions { projection, source_canonical, public_key }) returning a report with valid; selagraph::security::generate_signing_key() produces an ML-DSA key pair for tests and tooling in native builds. Cryptographic signing and the content-addressed store are delegated to the enprot crate in the native build and carried in pure-Rust authenticated encryption on WebAssembly.",
  },

  traceMapping: {
    heading: "NISO TRACE Minimum Provenance Payload (MPP)",
    body:
      "The NISO TRACE Minimum Provenance Payload (first outputs expected 2027) is represented by the source identity, content hash, component identifiers, timestamp, tool version, signature and optional AI disclosure:",
    rows: [
      ["source identity", "source.pid"],
      ["source content hash", "source.hash"],
      ["declared identifier", "source.declared_id"],
      ["component identifiers", "components[].id"],
      ["component hashes", "components[].hash"],
      ["generation timestamp", "generated.timestamp"],
      ["tool / engine version", "generated.engine"],
      ["output media type", "projection.media_type"],
      ["output content hash", "projection.hash"],
      ["signature", "signature"],
      ["AI-use disclosure", "ai_disclosure"],
    ],
  },

  c2paMapping: {
    heading: "C2PA-style content credential",
    body:
      "A C2PA-style content credential (claim plus assertions) maps to the manifest as follows. This is a compatibility mapping, not a C2PA JUMBF container: the manifest is plain JSON and the hashes and signatures verify with the engine's API and CLI.",
    rows: [
      ["claim generator", "generated.engine.name / generated.engine.version"],
      ["claim generator info", "generated.engine"],
      ["c2pa.hash.data assertion", "projection.hash"],
      ["c2pa.hash.data media type", "projection.media_type"],
      ["actions assertion", "source.pid → projection.target"],
      ["training-mining / AI disclosure", "ai_disclosure"],
      ["signature, algorithm, key id", "signature, signature.algorithm, signature.key_id"],
    ],
  },

  limits: [
    "Key custody is the caller's: a valid signature proves possession of the private key at signing time. Verify against a public key you trust; a manifest is not automatically trusted because it carries a signature.",
    "Timestamps are self-reported: no RFC 3161 timestamp authority is contacted. For an attested timestamp, record generated.timestamp in a trusted ledger.",
    "Hash algorithm: SHA3-256 throughout; no algorithm selector is accepted that would allow a weaker digest.",
    "Verification is offline: no network access and no revocation lookup.",
    "Unsigned manifests still carry the source, component and projection hashes and support integrity checking against a trusted manifest copy; they offer no origin authentication.",
    "A manifest of a default projection never reveals protected content: it hashes the projection bytes after the default safety view, and component hashes are digests, not content.",
    "AI disclosure is descriptive metadata supplied by the producer; the engine records it and signs it, and cannot verify whether the declaration is truthful.",
    "A chain anchor is not a C2PA credential and is not an eIDAS qualified electronic signature.",
  ],

  security: {
    heading: "The security layer (Extension 7)",
    body:
      "Extension 7, Security, provenance and trust, is the graph-native security model: reserved slots on any node for classification, immutable, muted, protected (recipients, algorithm, deterministic), stored, chain-anchor, key, cert, threshold, declassify-at, policy, escrow and rotation. Materialization views — full, protected and sanitized — are selected by options; keys, capabilities and the evaluation instant are evaluation options, never read from a file, device or network.",
    points: [
      "selagraph protect runs the protection pipeline (classification, protected content, muted content, signed chain anchors); selagraph verify-chain verifies parents, signer, payload hash, signature and timestamps (SG-Security-007 on failure).",
      "Extension 7 protection on WebAssembly carries pure-Rust authenticated encryption (AES-256-GCM, AES-256-SIV, AES-256-GCM-SIV), Argon2id/scrypt/PBKDF2 key derivation, SHA3 content addressing and ML-DSA / composite Ed25519 + ML-DSA signatures, with no cryptographic SG-Security-010 stubs.",
      "The threat model and hardening notes are in selagraph/selagraph-rs THREAT-MODEL.md and G9, Security guide.",
    ],
    links: [
      { label: "Extension 7: Security, provenance and trust", href: document("ext-security") },
      { label: "G9: Security guide", href: document("g9") },
      { label: "Security and provenance use case", href: "/use-cases/security/" },
      { label: "docs/trust.md", href: "https://github.com/selagraph/selagraph-rs/blob/main/docs/trust.md" },
      { label: "THREAT-MODEL.md", href: "https://github.com/selagraph/selagraph-rs/blob/main/THREAT-MODEL.md" },
    ],
  },

  release: {
    heading: "Release supply chain",
    body:
      "Releases publish through GitHub Actions OIDC with no long-lived registry tokens. The release workflows attach a sorted SHA256SUMS and a keyless Sigstore bundle, a CycloneDX SBOM and its Sigstore bundle, and configure build provenance and SBOM attestations; `install.sh` verifies the checksum and the keyless signature when cosign is installed.",
    artifacts: [
      { name: "SHA256SUMS + SHA256SUMS.bundle", what: "The checksums of the release archives (and wasm / crates) and their keyless Sigstore signature bundle, attached to the selagraph-cli-v* and selagraph-v* releases." },
      { name: "selagraph-cli.cdx.json + .bundle", what: "The CycloneDX SBOM of the CLI release and its Sigstore bundle; selagraph-rs.cdx.json and selagraph-wasm.cdx.json cover the crate and wasm releases." },
      { name: "selagraph-<version>.crate(.bundle)", what: "The published crate files with keyless signatures; the wasm and archive releases carry their own checksums and SBOMs." },
      { name: "cargo install selagraph-cli / cargo add selagraph", what: "The crates.io releases: selagraph and selagraph-cli at 0.0.22." },
    ],
    channels: [
      { name: "curl install script", status: "in the repository", detail: "install.sh detects the platform, downloads the release archive, verifies SHA-256 against SHA256SUMS, verifies the keyless Sigstore signature with cosign when installed, and installs selagraph into $HOME/.local/bin. Tested in CI against a local release fixture.", href: "https://github.com/selagraph/selagraph-rs/blob/main/install.sh" },
      { name: "Docker image", status: "built by workflow", detail: "The Dockerfile builds a multi-stage image with the native selagraph CLI, selagraph.wasm and selagraph-cli.wasm; the docker workflow smoke-tests it and pushes ghcr.io/selagraph/selagraph on main pushes (:main) and releases (:latest and :<version>).", href: "https://github.com/selagraph/selagraph-rs/blob/main/Dockerfile" },
      { name: "Homebrew formula", status: "formula source in the repository", detail: "packaging/homebrew/Formula/selagraph.rb and scripts/update-homebrew-formula.py generate the formula from the release digests; the homebrew workflow validates it and opens a PR against selagraph/homebrew-tap when the tap repository exists and the token has write access. The tap repository is not created yet.", href: "https://github.com/selagraph/selagraph-rs/tree/main/packaging/homebrew" },
      { name: "GitHub Action selagraph/action-check", status: "action source in the repository", detail: "action-check/action.yml and check.sh install the pinned CLI, run selagraph check --format sarif and upload the SARIF report. The source is in selagraph-rs; the standalone selagraph/action-check repository is not created yet.", href: "https://github.com/selagraph/selagraph-rs/tree/main/action-check" },
      { name: "PyPI, RubyGems and npm", status: "released", detail: "The Python, Ruby and TypeScript runtime packages (0.0.9, 0.0.10 and 0.0.9) bind the engine 0.0.21 through the C ABI or the wasm build.", href: "/tools/#runtimes" },
    ],
    docsHref: "https://github.com/selagraph/selagraph-rs/blob/main/docs/distribution.md",
    workflowHref:
      "https://github.com/selagraph/selagraph-rs/blob/main/.github/workflows/release-binary.yml",
  },

  issues: [
    {
      ref: "selagraph/selagraph-rs#151",
      href: "https://github.com/selagraph/selagraph-rs/issues/151",
      text: "Add content provenance: signed manifests aligned with NISO TRACE MPP and C2PA-style credentials — closed; released in the engine from 0.0.20.",
    },
    {
      ref: "selagraph/selagraph-rs#154",
      href: "https://github.com/selagraph/selagraph-rs/issues/154",
      text: "Distribution channels and supply-chain artifacts: Homebrew, Docker, install script, GitHub Action, SBOM and SLSA provenance — closed; released in the engine from 0.0.20.",
    },
    {
      ref: "selagraph/selagraph-rs#185",
      href: "https://github.com/selagraph/selagraph-rs/issues/185",
      text: "Exercise release supply chain and refresh distribution artifacts for 0.0.21+ — closed; released in the engine 0.0.22.",
    },
    {
      ref: "selagraph/selagraph-rs#177",
      href: "https://github.com/selagraph/selagraph-rs/issues/177",
      text: "Add SELAGRAPH_ABI_VERSION and enforce the C ABI compatibility contract — closed; released in the engine 0.0.22 (SELAGRAPH_ABI_VERSION, selagraph_abi_version and selagraph --abi-version).",
    },
    {
      ref: "selagraph/selagraph-rs#181",
      href: "https://github.com/selagraph/selagraph-rs/issues/181",
      text: "Complete accessibility conformance validation: PDF/UA-2, WCAG, EPUB, XLIFF/MF2 — closed; released in the engine 0.0.22 (the a11y and l10n checks, the external a11y gate and docs/accessibility-acr.md).",
    },
  ],

  links: [
    { label: "docs/trust.md", href: "https://github.com/selagraph/selagraph-rs/blob/main/docs/trust.md" },
    { label: "docs/distribution.md", href: "https://github.com/selagraph/selagraph-rs/blob/main/docs/distribution.md" },
    { label: "docs/accessibility.md", href: "https://github.com/selagraph/selagraph-rs/blob/main/docs/accessibility.md" },
    { label: "G9: Security guide", href: document("g9") },
    { label: "G10: Accessibility guide", href: document("g10") },
    { label: "G11: Localization guide", href: document("g11") },
    { label: "G12: Metanorma and MXG input", href: document("g12") },
    { label: "Extension 7: Security, provenance and trust", href: document("ext-security") },
    { label: "Compliance kits", href: "/compliance/" },
    { label: "Benchmarks", href: "/benchmarks/" },
  ],
};

/** The distribution block the Tools page renders: channels and supply-chain artifacts. */
export const DISTRIBUTION = {
  heading: "Distribution and supply chain",
  intro:
    "Every install channel is built and tested from selagraph/selagraph-rs; releases publish checksums, Sigstore bundles and CycloneDX SBOMs through GitHub Actions OIDC. The distribution notes are docs/distribution.md.",
  docsHref: "https://github.com/selagraph/selagraph-rs/blob/main/docs/distribution.md",
  channels: TRUST.release.channels,
  artifacts: TRUST.release.artifacts,
};
