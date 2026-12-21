# Mobile Testing and Mobile Automation AI Agent MCP Server

**Release: 2027.1.0** · 2027-ready mobile QA framework

This release is prepared for 2027 workflows with current Node.js and Playwright
commands, Android/iOS orchestration, and stable MCP integration guidance.

## Native mobile app testing for iOS & Android Real Devices

Mobile testing, mobile automation, mobile QA, and mobile test automation framework powered by AI agents and MCP tooling.

![Animation: an MCP client calls run_orchestrator, the Planner writes a test plan, the Generator turns it into tests, and the Healer patches a failing test and re-runs it until it passes](docs/how-it-works.svg)

## Project Overview: Mobile Testing, Mobile Automation, and Mobile QA
This repository provides an AI-powered framework for mobile testing and mobile test automation (plus web validation) using:

- Planner Agent: explores a target app or site and generates a structured Markdown test plan for mobile QA.
- Generator Agent: converts the Markdown test plan into executable Playwright or Mobilewright tests for mobile automation workflows.
- Healer Agent: runs tests, detects failures, and attempts automated repair cycles to improve mobile test automation stability.
- Android and iOS Orchestrators: run Planner -> Generator -> Healer as end-to-end pipelines for each platform and mobile testing lifecycle.
- MCP Server: exposes the framework as callable MCP tools over stdio for AI clients and automation platforms.

The framework is designed to accelerate mobile test authoring, improve test stability, and provide an extensible baseline for AI-assisted mobile QA workflows.

## Use Cases

- Generate first-pass Android and iOS test plans for new app features from a target URL or flow.
- Convert Markdown test plans into executable Playwright or Mobilewright test suites.
- Run self-healing retries to recover from flaky selectors and reduce manual test maintenance.
- Execute end-to-end Android and iOS orchestration pipelines for regression validation before releases.
- Expose mobile testing workflows as MCP tools for integration with AI clients and automation platforms.
- Standardize team QA workflows with repeatable planning, generation, execution, and healing stages.

## QA Adoption Guide

Adopt the framework in stages so web checks, mobile emulators/simulators, and AI-generated coverage can be introduced independently.

### 1. Define the test target

- **Web:** use a publicly reachable URL or a URL reachable from the CI runner.
- **Android:** use a web URL or a compiled Android app/package that the Mobilewright environment can launch.
- **iOS:** use a macOS/Xcode simulator or a supported cloud-device configuration for web and app validation.
- Record the expected environment, authentication flow, device matrix, target URL, and test data before adding tests.

### 2. Choose the adoption level

| Adoption level | What QA adds | Typical command |
| --- | --- | --- |
| Web smoke | Run and review the Playwright example suite | `npm run test:web` |
| Mobile viewport | Validate responsive Chromium and Safari-style projects | `npm run test:mobile-chrome` / `npm run test:mobile-safari` |
| Native mobile | Run Mobilewright specs against Android or iOS devices | `npm run test:android` / `npm run test:ios` |
| AI-assisted authoring | Generate plans/specs and optionally heal failures | `npm run orchestrate:android` / `npm run orchestrate:ios` |
| Tool integration | Expose workflows to an MCP-capable QA or engineering client | `npm run mcp:start` |

### 3. Add a QA-specific test suite

1. Put maintained plans in `plans/`.
2. Put Playwright web specs in `tests/` or `tests/generated/`.
3. Put Mobilewright Android/iOS specs in `tests/` with `-android-` or `-ios-` in the filename, or under `tests/generated/`.
4. Use the existing test structure for stable locators, setup/cleanup, data isolation, and environment-specific configuration.
5. Start with critical-path smoke cases, then expand to edge cases, accessibility, performance, and negative flows.
6. Keep an API key out of source control and review every AI-generated change before promoting it to a maintained suite.

### 4. Integrate into a release process

- Run web and mobile-viewport smoke tests on every pull request.
- Schedule Android/iOS device coverage by environment or release branch.
- Upload Playwright reports and healing reports as CI artifacts.
- Set healer retry limits explicitly with `--retries=<n>` and require human review when healed code changes.
- Treat AI planning/generation as a starting point: assertions, test data, authentication, and expected behavior must be validated by QA.

### 5. Verify the rollout

```bash
npm run doctor
npm run devices
npm run test:web
npm run test:mobile-chrome
npm run test:mobile-safari
npm run test:android
npm run test:ios
```

Use `npm run test:android` and `npm run test:ios` only after the corresponding platform prerequisites are available. The web and mobile-viewport commands do not require an Android or iOS device.

## Native Development Framework Support Matrix

The automation stack runs against Android and iOS app binaries/devices. In practice, this means support is based on platform runtime behavior rather than only the app framework.

| Native app development framework | Support status | Notes |
| --- | --- | --- |
| Android native (Kotlin/Java) | Supported | Run with the Android Mobilewright flow (`npm run test:android` / Android orchestrator). |
| iOS native (Swift/Objective-C) | Supported | Run with the iOS Mobilewright flow (`npm run test:ios` / iOS orchestrator). |
| React Native | Supported (via Android/iOS builds) | Test the compiled Android/iOS app using platform-specific selectors and flows. |
| Flutter | Supported (via Android/iOS builds) | Works through generated native app binaries on Android/iOS devices/simulators. |
| .NET MAUI / Xamarin | Supported (via Android/iOS builds) | Use Android/iOS pipelines after producing platform app builds. |
| Ionic / Cordova / Capacitor | Supported (via Android/iOS builds) | Treat as mobile app binaries; use web-context selectors where applicable. |

Notes:
- This project currently provides platform orchestrators for Android and iOS.
- Framework support is validated at runtime through the produced Android/iOS app package and testability of UI selectors.

## Quick Setup

### Web setup

Install the locked dependencies and Chromium:

```bash
npm ci
npx playwright install --with-deps chromium
npm run test:web
```

If the repository's lockfile is unavailable or intentionally not used, install with `npm install` instead of `npm ci`.

### Environment configuration

Create a local environment file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

The environment variables used or referenced by this repository are:

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | Only for AI plan, generation, and heal operations | Enables the OpenAI-backed agents; without it, Planner and Generator use static fallbacks and Healer cannot rewrite failing specs |
| `ANTHROPIC_API_KEY` | Optional; currently not consumed | Reserved in `.env.example` and not an alternative provider until the agent implementation is updated |
| `ANDROID_HOME` | Android SDK environments | Android SDK location |
| `JAVA_HOME` | Android toolchains that require it | Java/JDK location |
| `XCODE_PATH` | Optional on macOS | Custom Xcode installation path |
| `IOS_DEVICE_NAME` | Optional | Preferred iOS simulator/device name |
| `IOS_DEVICE_ID` | Optional | Preferred iOS simulator/device identifier |
| `MOBILE_USE_API_KEY` | Cloud iOS/Android device-provider usage | Authenticates a supported mobile-use.com device session |
| `MOBILE_USE_ENDPOINT` | Optional cloud-provider override | WebSocket endpoint for mobile-use.com |
| `TARGET_URL` | Optional | Default target value for external orchestration integrations |
| `HEALER_MAX_RETRIES` | Optional | Intended retry limit; pass `--retries=<n>` or configure callers explicitly |
| `DEPLOY_WEBHOOK_URL` | Optional in GitHub Actions | Repository secret used to trigger post-CI deployment |

Never commit `.env` or real credentials.

## Complete Dependencies

### Runtime

| Dependency | Requirement | Use |
| --- | --- | --- |
| Node.js | 22.0.0 or newer | Runs agents, MCP server, and orchestration scripts |
| npm | 10 or newer recommended | Installs and runs package scripts |
| Git | Recommended | Source control and CI checkout |

### Direct npm dependencies

| Package | Version | Use |
| --- | --- | --- |
| `mobilewright` | `^0.0.70` | Android/iOS test runner and mobile automation |
| `@playwright/test` | `^1.65.1` | Web and browser test runner |
| `playwright` | `^1.65.1` | Browser automation used by the Planner |
| `@modelcontextprotocol/sdk` | `^1.32.2` | MCP stdio server |
| `zod` | `^4.6.7` | MCP tool input schemas |
| `openai` | `^7.59.0` | OpenAI-backed Planner, Generator, and Healer |
| `dotenv` | `^18.0.10` | Loads `.env` configuration |
| `fs-extra` | `^11.4.1` | Extended filesystem utilities |
| `chalk` | `^6.0.1` | Terminal formatting |
| `axios` | `^1.21.1` | HTTP integrations |
| `cheerio` | `^1.2.0` | HTML parsing utilities |

Install the locked dependency set with:

```bash
npm ci
```

### Browser dependencies

Install Chromium for web and Planner operations:

```bash
npx playwright install --with-deps chromium
```

Install additional browsers only when running the corresponding Playwright projects:

```bash
npx playwright install chromium
npx playwright install firefox
npx playwright install webkit
```

The `test:mobile-safari` project uses a Playwright iPhone profile. A full Safari/WebKit environment may require WebKit system libraries; use `--with-deps` on supported Linux CI hosts.

### Android dependencies

Required for local Android automation:

- Android SDK Platform Tools, including `adb`
- Android SDK and emulator, or a physical Android device
- `ANDROID_HOME` pointing to the SDK root
- Java/JDK available as `JAVA_HOME` when required by the Android toolchain
- USB debugging enabled for physical devices
- The device or emulator unlocked and authorized for ADB
- `mobilecli` and `mobilewright` discoverable in the terminal

`mobilecli` is installed as a transitive dependency of `mobilewright`. Verify the tools:

```bash
npx mobilecli --version
adb version
adb devices
npm run doctor
npm run devices
```

### iOS dependencies

Local iOS automation requires:

- macOS
- Full Xcode installation
- Xcode Command Line Tools
- A booted iOS Simulator or a compatible physical-device/cloud setup
- `mobilecli` and `mobilewright`

Install Command Line Tools and verify simulator availability:

```bash
xcode-select --install
xcrun simctl list devices
xcrun simctl boot "iPhone 18"
npm run doctor
npm run devices
```

`IOS_DEVICE_NAME`, `IOS_DEVICE_ID`, and `XCODE_PATH` are optional environment values. The iOS orchestrator accepts `--device="<device name>"` directly.

Non-macOS hosts do not run local iOS simulators. Use a supported cloud-device provider and configure `MOBILE_USE_API_KEY` when the provider is used.

### MCP client dependency

The MCP server is a Node.js stdio process, not an HTTP server. The client must be able to launch:

```bash
node mcp/server.js
```

## Repository Structure for Mobile Testing Projects
```text
Mobile-App-Testing-AI-Agent-MCP-Server/
├── agents/
│   ├── planner.js
│   ├── generator.js
│   └── healer.js
├── mcp/
│   └── server.js
├── orchestrators/
│   ├── android-orchestrator.js
│   └── ios-orchestrator.js
├── tests/
│   ├── generated/
│   └── uselessweb/
│       ├── uselessweb.spec.js
│       ├── uselessweb-android.test.js
│       └── uselessweb-ios.test.js
├── plans/
│   └── uselessweb-org--web-test-plan.md
├── reports/
├── mobilewright.config.js
├── playwright.config.js
├── .env.example
└── package.json
```

### What each area does for mobile testing and automation
- agents: AI agent implementations for planning, generation, and healing in mobile test automation pipelines.
- mcp: stdio MCP server exposing planner, generator, healer, and orchestrator tools.
- orchestrators: platform-specific pipeline runners for Android and iOS mobile automation.
- tests: executable specs, including generated tests and curated examples for mobile QA.
- plans: Markdown test plans used as source input for code generation.
- reports: mobile testing and healing run artifacts.

## Usage Guide for Mobile Testing and Mobile QA
### 1. Run web test suite
```bash
npm run test:web
```

### 2. Run mobile viewport projects in Playwright (mobile testing)
```bash
npm run test:mobile-chrome
npm run test:mobile-safari
```

### 3. Run Android or iOS Mobilewright tests for mobile automation
```bash
npm run test:android
npm run test:ios
```

### 4. Use individual AI agents
#### Planner
```bash
npm run agent:planner
npm run agent:planner:android
npm run agent:planner:ios
```

Direct CLI example:

```bash
node agents/planner.js --url=https://indiarealtime.com/ --platform=web --out=plans/
```

#### Generator
```bash
npm run agent:generator
npm run agent:generator:android
npm run agent:generator:ios
```

Direct CLI example:

```bash
node agents/generator.js --plan=plans/uselessweb-org--web-test-plan.md --platform=web --out=tests/generated/
```

#### Healer
```bash
npm run agent:healer
npm run agent:healer:android
npm run agent:healer:ios
```

Direct CLI example:

```bash
node agents/healer.js --spec=tests/uselessweb/uselessweb.spec.js --platform=web --retries=3
```

### 5. Add a new test with Android and iOS agents (mobile test automation flow)
Use this flow when you want to create tests for a new target URL in your mobile QA process.

#### Android agent flow (plan -> generate -> run -> heal)
1. Generate an Android test plan:

```bash
node agents/planner.js --url=https://indiarealtime.com/ --platform=android --out=plans/
```

2. Generate Android tests from the plan:

```bash
node agents/generator.js --plan=plans/example-com-android-test-plan.md --platform=android --out=tests/generated/
```

3. Run the generated Android test:

```bash
npx mobilewright test tests/generated/example-com-android-test-plan.test.js
```

4. Auto-heal failing Android tests:

```bash
node agents/healer.js --spec=tests/generated/example-com-android-test-plan.test.js --platform=android --retries=3
```

#### iOS agent flow (plan -> generate -> run -> heal)
1. Generate an iOS test plan:

```bash
node agents/planner.js --url=https://indiarealtime.com/ --platform=ios --out=plans/
```

2. Generate iOS tests from the plan:

```bash
node agents/generator.js --plan=plans/example-com-ios-test-plan.md --platform=ios --out=tests/generated/
```

3. Run the generated iOS test:

```bash
npx mobilewright test tests/generated/example-com-ios-test-plan.test.js
```

4. Auto-heal failing iOS tests:

```bash
node agents/healer.js --spec=tests/generated/example-com-ios-test-plan.test.js --platform=ios --retries=3
```

#### Optional: use orchestrators instead of running each step manually
```bash
npm run orchestrate:android -- --url=https://indiarealtime.com/ --retries=3
npm run orchestrate:ios -- --url=https://indiarealtime.com/ --retries=3
```

### 6. Run orchestration pipelines for mobile automation
#### Android pipeline
```bash
npm run orchestrate:android
```

#### iOS pipeline
```bash
npm run orchestrate:ios
```

### 7. Run complete web AI pipeline
```bash
npm run pipeline:web
```

This executes Planner -> Generator -> Healer for web.

### 7b. Run complete mobile QA pipelines
For end-to-end mobile test automation on each platform:

```bash
npm run orchestrate:android
npm run orchestrate:ios
```

### 8. Start the MCP server
```bash
npm run mcp:start
```

The server runs on stdio and exposes tools including:

- health_check
- run_planner
- run_generator
- run_healer
- run_orchestrator
- list_repo_commands

### 9. Inspect MCP tools locally
```bash
npm run mcp:inspect
```

### 10. Example MCP client configuration
Use this in an MCP-capable client configuration file:

```json
{
   "mcpServers": {
      "mobile-testing-ai-agent": {
         "command": "node",
         "args": ["mcp/server.js"],
         "cwd": "."
      }
   }
}
```

### 11. CI/CD pipeline (GitHub Actions)
This repository now includes a CI/CD workflow at .github/workflows/ci-cd.yml.

CI behavior:
- Runs on pushes to main and pull requests targeting main.
- Installs dependencies with npm ci.
- Installs Playwright Chromium.
- Executes the web suite with npm run test:web.
- Uploads Playwright report artifacts when available.

CD behavior:
- Runs after CI on pushes to main.
- Triggers deployment only if DEPLOY_WEBHOOK_URL is configured as a repository secret.
- Safely skips deployment when the secret is not set.

To enable deployment, add this repository secret:
- DEPLOY_WEBHOOK_URL

## Contributing to Mobile Testing and Mobile Automation
Contributions are welcome. Please follow the workflow below:

1. Fork the repository.
2. Create a feature branch from main.
3. Keep changes focused and well-scoped.
4. Add or update tests for new behavior.
5. Run relevant checks before opening a PR:
   - npm run test:web
   - npm run test:all
   - npm run doctor (for mobile environments)
6. Open a pull request with:
   - clear problem statement
   - implementation summary
   - validation evidence (logs, test output, screenshots where useful)

### Contribution guidelines
- Prefer small, reviewable pull requests.
- Avoid unrelated refactors in the same PR.
- Preserve script and folder naming conventions.
- Document new commands and agent behaviors in this README.

## Acknowledgements
This project is built on top of the excellent Mobilewright ecosystem.

- Mobilewright framework: https://github.com/mobile-next/mobilewright
- Mobilewright documentation: https://mobilewright.dev

Special thanks to the Mobilewright maintainers and contributors for enabling practical mobile automation workflows across Android and iOS.

## License
ISC

## Mobile Testing FAQ

### What is native mobile test automation?
Mobile test automation is the practice of using tools and scripts to validate mobile apps and mobile web experiences automatically across Android and iOS.

### How does this repository help with mobile QA?
This project supports mobile QA with AI-driven planning, test generation, and self-healing execution, plus Android and iOS orchestration flows.

### Is this suitable for mobile automation teams?
Yes. It is built for teams that need scalable mobile automation, repeatable test pipelines, and faster feedback cycles for releases.

### Which mobile testing keywords does this framework target?
This framework focuses on practical workflows for mobile testing, mobile automation, mobile QA, and mobile test automation.


## Questions?

If you have any questions:
- 💬 Open a [GitHub Discussion](https://github.com/padmarajnidagundi/Playwright-AI-Agent-POM-MCP-Server/discussions)
- 🐛 Report bugs via [GitHub Issues](https://github.com/padmarajnidagundi/Playwright-AI-Agent-POM-MCP-Server/issues)
- 📧 Email: padmaraj dot nidagundi at gmail.com

**Response time:** Typically 24-48 hours.

---

### First-Time Contributors Welcome! 👋👋👋👋👋👋

New to open source? No problem! Look for issues tagged with `good-first-issue` or `help-wanted`. We provide mentorship and guidance to help you succeed.

**Thank you for making test automation better for everyone!** 🚀
