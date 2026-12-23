const REACT = ["react", "preact"]

/**
 * What a technology can be used with, for the interactive learning maps: a framework, ORM, test tool or package
 * manager lists the languages (or frameworks) it is used from. An item with no entry here goes with every choice.
 * A list only narrows a step that depends on a step holding at least one of its ids (lib/learning-paths.ts), so
 * one list can name languages for the Backend map and frameworks for another map.
 */
const JVM = ["java", "kotlin"]
const JS = ["typescript", "javascript"]
// the game engines scripted in JavaScript or TypeScript
// microcontroller boards (the Raspberry Pi is a Linux computer)
const MCU = ["arduino", "esp32", "raspberry_pi_pico", "stm32", "nrf52"]
const WEB_ENGINES = ["phaser", "threejs", "babylonjs", "cocos_creator"]
// the mobile languages and UI frameworks that build for Android, and for Apple platforms
const ANDROID = ["kotlin", "java", "dart", ...JS, "csharp", "jetpack_compose", "compose_multiplatform", "flutter", "react_native", "dotnet_maui", "ionic", "expo", "capacitor", "nativescript"]
const APPLE = ["swift", "objective_c", "kotlin", "dart", ...JS, "csharp", "swiftui", "uikit", "compose_multiplatform", "flutter", "react_native", "dotnet_maui", "ionic", "expo", "capacitor", "nativescript"]

export const WORKS_WITH: Readonly<Record<string, readonly string[]>> = {
  // Python
  django: ["python"], fastapi: ["python"], flask: ["python"],
  // add-ons, servers and FastAPI-style toolkits name their frameworks too: they narrow the framework step's extras to the chosen framework
  litestar: ["python", "fastapi"], starlette: ["python", "fastapi"],
  drf: ["python", "django"], django_ninja: ["python", "django"],
  uvicorn: ["python", "fastapi", "django"], gunicorn: ["python", "django", "flask"],
  sqlalchemy: ["python"], pytest: ["python"], hypothesis: ["python"], locust: ["python"], uv: ["python"], pip: ["python"], poetry: ["python"], pycharm: ["python"],
  // JavaScript and TypeScript (the runtimes are extras of the language step)
  javascript: [...JS, ...WEB_ENGINES], nodejs: JS, bun: JS, deno: JS,
  express: JS, nestjs: JS, fastify: JS, hono: JS, koa: JS, prisma: JS, drizzle_orm: JS, typeorm: JS, kysely: JS,
  sequelize: JS, jest: JS, vitest: JS, npm: JS, pnpm: JS, yarn: JS,
  // Go
  gin: ["go"], echo: ["go"], fiber: ["go"], gorm: ["go"], testify: ["go"], go_modules: ["go"], goland: ["go"],
  // Java and Kotlin
  spring_boot: JVM, quarkus: JVM, micronaut: JVM, hibernate: JVM, junit: JVM, maven: JVM, gradle: JVM, intellij_idea: JVM,
  ktor: ["kotlin"],
  // C#
  dotnet: ["csharp"], aspnet_core: ["csharp"], ef_core: ["csharp"], xunit: ["csharp"], nuget: ["csharp"], rider: ["csharp", "cpp"],
  // PHP
  laravel: ["php"], symfony: ["php"], eloquent: ["php"], doctrine: ["php"], phpunit: ["php"], composer: ["php"],
  // Ruby
  rails: ["ruby"], sinatra: ["ruby"], active_record: ["ruby"], rspec: ["ruby"], bundler: ["ruby"],
  // Rust
  axum: ["rust"], actix_web: ["rust"], diesel: ["rust"], cargo: ["rust"],
  // Elixir
  phoenix: ["elixir"], ecto: ["elixir"], exunit: ["elixir"], mix: ["elixir"],
  // Frontend: what goes with each UI framework (and, for the Tailwind kits, with Tailwind CSS)
  styled_components: REACT, emotion: REACT,
  mui: ["react"], ant_design: ["react"], mantine: ["react"], chakra_ui: ["react"], radix_ui: ["react"],
  shadcn_ui: ["react", "tailwindcss"], headless_ui: ["react", "vue", "tailwindcss"], daisyui: ["tailwindcss"],
  skeleton: ["svelte", "tailwindcss"], vuetify: ["vue"], primevue: ["vue"], element_plus: ["vue"],
  angular_material: ["angular"], ng_zorro: ["angular"],
  tanstack_query: ["react", "preact", "vue", "angular", "svelte", "solid", "react_native", "ionic"], zustand: [...REACT, "react_native", "ionic"], pinia: ["vue"],
  swr: REACT, urql: ["react", "preact", "vue", "svelte", "solid"], relay: ["react"],
  redux_toolkit: [...REACT, "react_native", "ionic"], jotai: REACT, valtio: REACT, preact_signals: REACT, nuqs: ["react"],
  vuex: ["vue"], ngrx: ["angular"], ngxs: ["angular"],
  react_router: ["react"], tanstack_router: ["react", "solid"], nextjs: ["react"], remix: ["react"],
  vue_router: ["vue"], nuxt: ["vue"], sveltekit: ["svelte"],
  react_hook_form: REACT, formik: ["react"], framer_motion: ["react"],
  tanstack_form: ["react", "vue", "angular", "svelte", "solid", "lit"],
  testing_library: ["react", "preact", "vue", "angular", "svelte", "solid"], vue_test_utils: ["vue"],
  // Machine learning: what goes with each deep-learning framework (Transformers 5 runs on PyTorch only)
  pytorch_lightning: ["pytorch"], fastai: ["pytorch"], keras: ["tensorflow", "jax", "pytorch"],
  transformers: ["pytorch"], vllm: ["pytorch"],
  // DevOps: CI/CD services of each Git host, and the tools of one cloud
  github_actions: ["github"], gitlab_ci: ["gitlab"], bitbucket_pipelines: ["bitbucket"], circleci: ["github", "gitlab", "bitbucket"],
  cloudformation: ["aws"], bicep: ["azure"], eks: ["aws"], gke: ["gcp"], aks: ["azure"],
  // Cybersecurity: the tools of the systems you defend, and of one cloud
  bash: ["linux"], powershell: ["windows"], nftables: ["linux"], fail2ban: ["linux"], sysmon: ["windows"],
  active_directory: ["windows"], microsoft_defender: ["windows"],
  guardduty: ["aws"], microsoft_sentinel: ["azure"], google_scc: ["gcp"],
  // Mobile: the language step picks the stack, the UI framework step narrows it further; platform tools list both
  android: ANDROID, android_studio: ANDROID, material_design: ANDROID, fcm: ANDROID, google_play: ANDROID,
  ios: APPLE, xcode: APPLE, human_interface_guidelines: APPLE, apns: APPLE, app_store: APPLE, testflight: APPLE, xcode_cloud: APPLE,
  jetpack_compose: ["kotlin"], compose_multiplatform: ["kotlin"], swiftui: ["swift"], uikit: ["swift", "objective_c", "swiftui"],
  flutter: ["dart"], react_native: JS, ionic: JS, nativescript: JS, expo: [...JS, "react_native"], capacitor: [...JS, "ionic"],
  dotnet_maui: ["csharp"], visual_studio: ["csharp", "cpp", "dotnet_maui"],
  swift_package_manager: ["swift"], cocoapods: ["swift", "objective_c"], pub: ["dart"],
  jetpack_viewmodel: ["jetpack_compose", "compose_multiplatform"], combine: ["swiftui", "uikit"], tca: ["swiftui"],
  riverpod: ["flutter"], bloc: ["flutter"], provider: ["flutter"], getx: ["flutter"], communitytoolkit_mvvm: ["dotnet_maui"],
  retrofit: ["kotlin", "java", "jetpack_compose"], okhttp: ["kotlin", "java", "jetpack_compose"], alamofire: ["swift"], dio: ["dart"], refit: ["csharp"], axios: JS,
  apollo_client: [...REACT, "react_native"],
  room: ["kotlin", "java"], swiftdata: ["swift"], core_data: ["swift", "objective_c"], drift: ["dart"],
  xctest: ["swift", "objective_c"], flutter_test: ["dart"], espresso: ["kotlin", "java"], detox: JS,
  eas: ["react_native"],
  // Game development: the engine picks the language; languages list engines only, so they narrow no other map
  csharp: ["unity", "godot", "monogame"], cpp: ["unreal_engine", "raylib", ...MCU, "raspberry_pi"], blueprints: ["unreal_engine"], gdscript: ["godot"], gml: ["gamemaker"],
  lua: ["defold", "love2d"], typescript: WEB_ENGINES, rust: ["bevy", "esp32", "stm32", "nrf52", "raspberry_pi_pico", "raspberry_pi"], python: ["pygame", "renpy", "raspberry_pi"],
  fmod: ["unity", "unreal_engine", "godot"], wwise: ["unity", "unreal_engine"],
  hlsl: ["unity", "unreal_engine", "monogame"],
  glsl: ["godot", "gamemaker", "defold", "phaser", "bevy", "threejs", "babylonjs", "raylib", "love2d"],
  webgl: [...WEB_ENGINES, "defold", "unity", "godot", "gamemaker"],
  netcode_for_gameobjects: ["unity"], mirror: ["unity"], photon: ["unity", "unreal_engine"],
  nakama: ["unity", "unreal_engine", "godot", "defold", ...WEB_ENGINES], colyseus: ["unity", "defold", ...WEB_ENGINES],
  // QA: the language step narrows the test tools; Playwright and Selenium go with every language of the QA map
  testng: JVM, nunit: ["csharp"], playwright: ["java", "python", "csharp", ...JS], selenium: ["java", "python", "csharp", ...JS, "kotlin", "ruby"],
  cypress: JS, webdriverio: JS, puppeteer: JS,
  cucumber: [...JVM, ...JS, "ruby"], behave: ["python"], robot_framework: ["python"], reqnroll: ["csharp"],
  rest_assured: JVM, karate: JVM, requests: ["python"], supertest: JS, restsharp: ["csharp"],
  mockito: JVM, msw: JS, jacoco: JVM, istanbul: JS, coverage_py: ["python"],
  newman: ["postman"],
  // Embedded: the board picks the languages, SDKs, RTOS and radios; the language narrows the editor
  c: ["esp32", "raspberry_pi_pico", "stm32", "nrf52", "raspberry_pi"],
  micropython: ["esp32", "raspberry_pi_pico", "stm32", "nrf52"], circuitpython: ["esp32", "raspberry_pi_pico", "nrf52"],
  arduino_ide: ["arduino", "esp32", "raspberry_pi_pico", "stm32", "nrf52", "c", "cpp"], platformio: [...MCU, "c", "cpp"],
  esp_idf: ["esp32", "c", "cpp", "rust"], stm32cubeide: ["stm32", "c", "cpp"], pico_sdk: ["raspberry_pi_pico", "c", "cpp"], nrf_connect_sdk: ["nrf52", "c", "cpp"],
  thonny: ["esp32", "raspberry_pi_pico", "raspberry_pi", "micropython", "python"],
  freertos: ["arduino", "esp32", "stm32", "raspberry_pi_pico", "nrf52"], zephyr: ["esp32", "stm32", "nrf52", "raspberry_pi_pico"], linux: ["raspberry_pi"],
  wifi: ["esp32", "raspberry_pi_pico", "raspberry_pi"], bluetooth: ["esp32", "nrf52", "raspberry_pi_pico", "raspberry_pi"], zigbee: ["esp32", "nrf52"],
  // Networking: the vendor narrows the labs and automation libraries, the cloud its virtual network
  packet_tracer: ["cisco_ios"], containerlab: ["cisco_ios", "junos", "routeros", "arista_eos"], winbox: ["routeros"],
  napalm: ["cisco_ios", "junos", "arista_eos"],
  aws_vpc: ["aws"], azure_vnet: ["azure"], gcp_vpc: ["gcp"],
}
