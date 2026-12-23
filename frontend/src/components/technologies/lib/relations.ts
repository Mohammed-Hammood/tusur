/** Factual links between technologies, by id. The reverse direction is worked out from these. */
type Relations = Readonly<Record<string, readonly string[]>>;

export const BUILT_WITH: Relations = {
  vite: ["typescript"], gradle: ["java"], deno: ["rust"], prometheus: ["go"], grafana: ["go", "typescript"],
  rails: ["ruby"], laravel: ["php"], kafka: ["java", "scala"], rabbitmq: ["erlang"],
  drf: ["django", "python"], flutter: ["dart", "cpp"], react_native: ["react"], swiftui: ["swift"], jetpack_compose: ["kotlin"],
  angular: ["typescript"], express: ["javascript"], nestjs: ["typescript"], sqlite: ["c"], elasticsearch: ["java"],
  terraform: ["go"], ansible: ["python"], jenkins: ["java"], numpy: ["python", "c"], pandas: ["python"], scikit_learn: ["python"],
  react: ["javascript"], vue: ["typescript"], nextjs: ["react"], axios: ["javascript"], i18next: ["javascript"],
  redux_toolkit: ["typescript"], react_router: ["typescript"], framer_motion: ["typescript"], lodash: ["javascript"], date_fns: ["typescript"],
  d3: ["javascript"], threejs: ["javascript"], chartjs: ["typescript"], react_hook_form: ["typescript"], swr: ["typescript"], mui: ["typescript"],
  socket_io: ["typescript"], mongoose: ["javascript"], typeorm: ["typescript"], sequelize: ["javascript"], sqlalchemy: ["python"], pydantic: ["python", "rust"],
  celery: ["python"], hibernate: ["java"], tokio: ["rust"], serde: ["rust"], gorm: ["go"],
  alamofire: ["swift"], kingfisher: ["swift"], snapkit: ["swift"], rxswift: ["swift"], realm: ["swift", "cpp"], lottie: ["swift"], tca: ["swift"], swift_nio: ["swift"],
  langchain: ["python"], keras: ["python"], opencv: ["cpp"], scipy: ["python", "c"], onnx: ["cpp", "python"], jupyter: ["python"], polars: ["rust"], spacy: ["python"], mlflow: ["python"],
  wireshark: ["c"], wireguard: ["c"], traefik: ["go"], envoy: ["cpp"], istio: ["go"], openvpn: ["c"], openssh: ["c"],
  vscode: ["typescript"], intellij_idea: ["java", "kotlin"], eclipse: ["java"], vim: ["c"], neovim: ["c", "lua"], emacs: ["c"], zed: ["rust"], sublime_text: ["cpp"],
  tanstack_query: ["typescript"], zustand: ["typescript"], zod: ["typescript"], prisma: ["typescript"],
  tailwindcss: ["typescript", "rust"], django: ["python"], flask: ["python"], fastapi: ["python", "starlette", "pydantic"], gin: ["go"],
  spring_boot: ["java"], tomcat: ["java"], caddy: ["go"], docker: ["go"], kubernetes: ["go"], ollama: ["go"],
  linux: ["c"], freebsd: ["c"], openbsd: ["c"], nginx: ["c"], apache: ["c"], haproxy: ["c"], git: ["c"], postgresql: ["c"], redis: ["c"], mysql: ["cpp", "c"],
  mongodb: ["cpp"], clickhouse: ["cpp"], tarantool: ["c", "cpp"], nodejs: ["cpp", "javascript"],
  pytorch: ["python", "cpp"], tensorflow: ["cpp", "python"], catboost: ["cpp"], huggingface: ["python"],
  // Python frameworks
  starlette: ["python"], litestar: ["python"], sanic: ["python"], aiohttp: ["python"], falcon: ["python"], pyramid: ["python"], bottle: ["python"], quart: ["python"], cherrypy: ["python"], web2py: ["python"], masonite: ["python"], robyn: ["python", "rust"], blacksheep: ["python"], django_ninja: ["django", "pydantic", "python"], wagtail: ["django", "python"], twisted: ["python"], strawberry: ["python"], graphene: ["python"], uvicorn: ["python"], gunicorn: ["python"], streamlit: ["python"], gradio: ["python", "svelte"], dash: ["python", "react"], panel: ["python"], taipy: ["python"], reflex: ["python", "react", "nextjs"], nicegui: ["python", "vue"], flet: ["python", "flutter"], pyqt: ["python", "qt"], pyside: ["python", "qt"], tkinter: ["python"], wxpython: ["python"], kivy: ["python"], beeware: ["python"], textual: ["python"], typer: ["click", "python"], click: ["python"], robot_framework: ["python"], behave: ["python"], hypothesis: ["python"], locust: ["python"], scrapy: ["python"], prefect: ["python"], dagster: ["python"], luigi: ["python"], kedro: ["python"], ray: ["python"], dask: ["python"], bentoml: ["python"], langgraph: ["langchain", "python"], crewai: ["python"], autogen: ["python"], haystack: ["python"], dspy: ["python"], odoo: ["python", "javascript", "postgresql"], frappe: ["python", "javascript"], pygame: ["python", "c"], renpy: ["python"], sphinx: ["python"], mkdocs: ["python"],
  // Mobile
  compose_multiplatform: ["kotlin"], uikit: ["objective_c", "swift"], ionic: ["typescript"], capacitor: ["typescript"], expo: ["react_native", "typescript"], riverpod: ["dart"], bloc: ["dart"], provider: ["dart"], getx: ["dart"], dio: ["dart"], drift: ["dart"], retrofit: ["java"], okhttp: ["kotlin"], room: ["kotlin", "java"], refit: ["csharp"], communitytoolkit_mvvm: ["csharp"], fastlane: ["ruby"], cocoapods: ["ruby"], swift_package_manager: ["swift"], appwrite: ["php", "typescript"], maestro: ["kotlin"], detox: ["javascript"],
  // Game development
  gamemaker: ["cpp"], bevy: ["rust"], phaser: ["typescript"], monogame: ["csharp"], defold: ["cpp", "lua"], love2d: ["cpp", "lua"], raylib: ["c"], babylonjs: ["typescript"], cocos_creator: ["typescript", "cpp"], gdscript: ["cpp"], tiled: ["cpp"], audacity: ["cpp"], renderdoc: ["cpp"], git_lfs: ["go"], mirror: ["csharp"], nakama: ["go"], colyseus: ["typescript"], netcode_for_gameobjects: ["csharp"],
  // QA
  testng: ["java"], nunit: ["csharp"], webdriverio: ["typescript"], puppeteer: ["typescript"], cucumber: ["java", "javascript", "ruby"], reqnroll: ["csharp"], rest_assured: ["java"], karate: ["java"], requests: ["python"], supertest: ["javascript"], restsharp: ["csharp"], newman: ["javascript"], wiremock: ["java"], mockito: ["java"], gatling: ["scala", "java"], axe_core: ["javascript"], pa11y: ["javascript"], allure: ["java"], jacoco: ["java"], istanbul: ["javascript"], coverage_py: ["python"],
  // Embedded
  micropython: ["c"], circuitpython: ["c"], platformio: ["python"], esp_idf: ["c"], pico_sdk: ["c"], nrf_connect_sdk: ["c"], thonny: ["python"], gcc: ["c", "cpp"], cmake: ["cpp"], make: ["c"], gdb: ["c"], openocd: ["c"], sigrok: ["c", "cpp"], zephyr: ["c"], mosquitto: ["c"], node_red: ["javascript"], home_assistant: ["python"], kicad: ["cpp"], renode: ["csharp"], litert: ["cpp"],
  // Networking
  junos: ["freebsd"], routeros: ["linux"], arista_eos: ["linux"], openwrt: ["linux"], vyos: ["linux"], pfsense: ["freebsd"], opnsense: ["freebsd"], gns3: ["python"], containerlab: ["go"], iperf: ["c"], zabbix: ["c", "php"], librenms: ["php"], netmiko: ["python"], napalm: ["python"], nornir: ["python"], scapy: ["python"], netbox: ["python", "django"], cilium: ["go"], calico: ["go"],
};

/** A runtime or virtual machine; "java" stands for the JVM and "erlang" for the BEAM. */
export const RUNS_ON: Relations = {
  gradle: ["java"], kafka: ["java"], rabbitmq: ["erlang"],
  express: ["nodejs"], nestjs: ["nodejs"], jenkins: ["java"], elasticsearch: ["java"],
  kotlin: ["java"], scala: ["java"], clojure: ["java"], groovy: ["java"],
  eclipse: ["java"], intellij_idea: ["java"],
  elixir: ["erlang"], gleam: ["erlang"], nextjs: ["nodejs"], prisma: ["nodejs"],
};

/** Groups of technologies that do the same job; each one lists the others as its alternatives. */
export const ALTERNATIVE_GROUPS: readonly (readonly string[])[] = [
  ["github", "gitlab", "bitbucket", "azure_devops", "gitea", "forgejo", "codeberg", "gogs", "sourcehut", "gitee", "gitflic", "gitverse", "sourceforge", "launchpad"],
  // JavaScript package managers
  ["npm", "pnpm", "yarn", "bun", "bower"],
  // JavaScript bundlers and build tools
  ["vite", "webpack", "rollup", "esbuild", "parcel", "turbopack"],
  // JavaScript compilers (new syntax, JSX and TypeScript to plain JavaScript)
  ["babel", "swc", "esbuild"],
  // CSS frameworks (daisyUI: ready component classes, like Bootstrap's, on top of Tailwind CSS)
  ["tailwindcss", "bootstrap", "bulma", "foundation", "unocss", "pico_css", "daisyui"],
  // Component libraries for React
  ["mui", "ant_design", "chakra_ui", "mantine", "shadcn_ui", "radix_ui", "headless_ui"],
  // Component libraries for Vue (Headless UI has a Vue version too)
  ["vuetify", "primevue", "headless_ui", "element_plus"],
  // Global stores for React
  ["redux_toolkit", "redux", "zustand", "mobx", "mobx_state_tree", "valtio", "easy_peasy", "rematch", "pullstate", "hookstate", "legend_state", "effector", "overmind"],
  // Atomic state
  ["jotai", "recoil", "reatom", "nanostores"],
  // Signals
  ["preact_signals", "tanstack_store", "signia", "legend_state"],
  // Vue stores
  ["pinia", "vuex"],
  // Angular state
  ["ngrx", "ngxs", "akita", "elf"],
  // State machines
  ["xstate", "robot", "zag_js"],
  // Server-state caches
  ["tanstack_query", "swr"],
  // GraphQL clients
  ["apollo_client", "urql", "relay"],
  // Local-first sync engines
  ["rxdb", "electricsql", "zero", "replicache"],
  // Form libraries
  ["react_hook_form", "formik", "tanstack_form"],
  // Russian clouds
  ["yandex_cloud", "vk_cloud", "cloud_ru", "selectel", "timeweb_cloud", "reg_ru", "beget", "k2_cloud", "t1_cloud", "mws", "beeline_cloud", "cloud4y", "dataline", "linxdatacenter", "vdsina", "firstvds", "ruvds", "hostkey"],
  // Chinese clouds
  ["alibaba_cloud", "tencent_cloud", "huawei_cloud", "baidu_ai_cloud", "volcano_engine", "jd_cloud", "tianyi_cloud", "china_mobile_cloud", "china_unicom_cloud", "kingsoft_cloud", "ucloud", "qingcloud", "inspur_cloud", "qiniu", "vnet", "sinnet", "aws_china", "azure_china"],
  // CI/CD
  ["github_actions", "gitlab_ci", "jenkins", "azure_devops"],
  // Infrastructure as code
  ["terraform", "opentofu", "pulumi", "ansible"],
  // Containers
  ["docker", "podman"],
  // Hypervisors and virtual machines
  ["proxmox_ve", "vmware_esxi", "kvm", "qemu", "virtualbox", "vagrant"],
  // Java back-end frameworks
  ["spring", "spring_boot", "quarkus", "micronaut", "ktor"],
  // Java build tools
  ["maven", "gradle"],
  // Node.js web frameworks
  ["express", "fastify", "koa", "hono", "nestjs"],
  // Python package managers
  ["pip", "poetry", "uv"],
  // Rust web frameworks
  ["actix_web", "axum"],
  // Go web frameworks
  ["gin", "fiber", "echo"],
  // PHP frameworks
  ["laravel", "symfony"],
  // Cross-platform mobile frameworks
  ["flutter", "react_native", "dotnet_maui", "xamarin", "jetpack_compose", "swiftui", "uikit", "compose_multiplatform", "ionic", "nativescript"],
  // Serverless and managed SQL databases
  ["amazon_rds", "neon", "planetscale", "turso", "supabase"],
  // Search engines
  ["elasticsearch", "opensearch", "meilisearch", "typesense"],
  // Vector databases
  ["qdrant", "pinecone", "milvus"],
  // JavaScript test runners
  ["jest", "vitest", "mocha", "jasmine", "karma"],
  // End-to-end tests
  ["playwright", "cypress", "selenium", "protractor", "webdriverio", "puppeteer"],
  // Error and performance monitoring
  ["sentry", "datadog", "grafana", "prometheus"],
  // Tracing
  ["jaeger", "opentelemetry"],
  // Shells
  ["bash", "zsh", "fish", "powershell"],
  // Terminal apps
  ["warp", "iterm2", "tmux"],
  // AI code editors
  ["cursor", "windsurf", "vscode"],
  // Terminal editors
  ["vim", "neovim", "emacs", "nano", "helix"],
  // API clients
  ["postman", "insomnia", "bruno"],
  // Database clients
  ["dbeaver", "datagrip", "pgadmin", "tableplus"],
  // Real-time web
  ["websocket", "webrtc", "socket_io"],
  // Sign-in and tokens
  ["oauth", "oidc", "jwt"],
  // Data formats
  ["json", "yaml", "xml"],
  // RHEL-compatible Linux
  ["rhel", "centos", "rocky_linux", "almalinux"],
  // Desktop Linux
  ["ubuntu", "linux_mint", "fedora", "manjaro", "opensuse"],
  // AI chat assistants
  ["openai_gpt", "claude", "gemini", "grok", "perplexity", "deepseek", "qwen", "gigachat", "yandexgpt"],
  // Image generation
  ["stable_diffusion", "midjourney"],
  // LLM frameworks
  ["langchain", "llamaindex", "haystack", "dspy", "langgraph"],
  // Running models locally
  ["ollama", "llama_cpp", "vllm"],
  // Deep-learning frameworks
  ["pytorch", "tensorflow", "jax", "keras", "pytorch_lightning"],
  // Svelte and React meta-frameworks
  ["nextjs", "nuxt", "sveltekit", "remix", "astro"],
  // TypeScript SQL toolkits
  ["prisma", "drizzle_orm", "kysely", "typeorm", "sequelize"],
  // Chip makers
  ["tsmc", "smic", "intel", "samsung"],
  // Chip designers
  ["nvidia", "amd", "qualcomm", "mediatek", "arm", "apple"],
  // Payments
  ["stripe", "paypal"],
  // Messaging and community apps
  ["discord", "telegram", "slack"],
  // Russian marketplaces
  ["ozon", "wildberries"],
  // Mobile operating systems
  ["android", "ios", "harmonyos", "hyperos"],
  // Code editors from the Electron era
  ["atom", "vscode", "sublime_text"],
  // Linters
  ["eslint", "biome", "tslint", "ruff"],
  // Date libraries
  ["date_fns", "moment"],
  // Python web frameworks
  ["django", "flask", "fastapi", "starlette", "litestar", "sanic", "aiohttp", "falcon", "pyramid", "bottle", "quart", "cherrypy", "tornado", "web2py", "masonite", "robyn", "blacksheep"],
  // Django API toolkits
  ["drf", "django_ninja"],
  // Python servers
  ["uvicorn", "gunicorn"],
  // Python GraphQL libraries
  ["strawberry", "graphene"],
  // Python data apps
  ["streamlit", "gradio", "dash", "panel", "taipy", "reflex", "nicegui"],
  // Python desktop and mobile GUIs
  ["pyqt", "pyside", "tkinter", "wxpython", "kivy", "beeware", "flet"],
  // Python command-line libraries
  ["click", "typer"],
  // Python acceptance testing
  ["robot_framework", "behave", "cucumber", "reqnroll"],
  // Load testing
  ["k6", "jmeter", "locust", "gatling"],
  // Workflow orchestration
  ["airflow", "prefect", "dagster", "luigi", "kedro"],
  // Distributed computing
  ["spark", "ray", "dask"],
  // AI agent frameworks
  ["langgraph", "crewai", "autogen"],
  // Python documentation generators
  ["sphinx", "mkdocs"],
  // Open-source ERP
  ["odoo", "frappe"],
  // Python game libraries
  ["pygame", "renpy"],
  // Cloud data warehouses
  ["snowflake", "bigquery", "redshift", "databricks", "clickhouse"],
  // Business intelligence
  ["power_bi", "tableau", "looker", "metabase", "superset"],
  // Python charts
  ["matplotlib", "seaborn", "plotly"],
  // Open table formats
  ["iceberg", "delta_lake"],
  // Online notebooks
  ["google_colab", "kaggle"],
  // AI coding assistants
  ["github_copilot", "cursor", "windsurf"],
  // Vector databases
  ["pgvector", "qdrant", "pinecone", "chroma", "weaviate", "milvus"],
  // LLM observability
  ["langsmith", "langfuse", "wandb"],
  // Stream processing
  ["kafka", "flink"],
  // Gradient boosting
  ["xgboost", "lightgbm", "catboost"],
  // Experiment tracking
  ["mlflow", "wandb", "tensorboard"],
  // Cloud ML platforms
  ["sagemaker", "vertex_ai", "azure_ml"],
  // Text processing (NLP)
  ["spacy", "nltk"],
  // Ruby web frameworks
  ["rails", "sinatra"],
  // PHP ORMs
  ["eloquent", "doctrine"],
  // Client-side routers
  ["react_router", "tanstack_router", "vue_router"],
  // Angular component libraries
  ["angular_material", "ng_zorro"],
  // Tailwind CSS component kits
  ["skeleton", "daisyui"],
  // CI/CD services
  ["github_actions", "gitlab_ci", "bitbucket_pipelines", "circleci", "jenkins"],
  // Cloud infrastructure as code
  ["terraform", "opentofu", "pulumi", "cloudformation", "bicep"],
  // Configuration management
  ["ansible", "puppet", "chef"],
  // Local and small Kubernetes
  ["minikube", "k3s"],
  // Managed Kubernetes
  ["eks", "gke", "aks"],
  // GitOps
  ["argo_cd", "flux"],
  // Security Linux distributions
  ["kali_linux", "parrot_os"],
  // Web security proxies
  ["burp_suite", "owasp_zap"],
  // Password crackers
  ["hashcat", "john_the_ripper"],
  // Packet capture
  ["wireshark", "tcpdump"],
  // SIEM
  ["splunk", "wazuh", "microsoft_sentinel"],
  // Network intrusion detection
  ["suricata", "zeek"],
  // Vulnerability scanners
  ["openvas", "nessus"],
  // Hacking practice platforms
  ["hack_the_box", "tryhackme"],
  // Cloud threat detection
  ["guardduty", "microsoft_sentinel", "google_scc"],
  // Static analysis for security
  ["semgrep", "sonarqube"],
  // Flutter state management
  ["riverpod", "bloc", "provider", "getx"],
  // Mobile HTTP clients
  ["retrofit", "okhttp", "ktor", "alamofire", "dio", "refit"],
  // On-device databases
  ["room", "swiftdata", "core_data", "drift"],
  // Backend as a service
  ["firebase", "supabase", "appwrite"],
  // Push notifications
  ["fcm", "apns", "onesignal"],
  // Mobile UI tests
  ["espresso", "xctest", "detox", "maestro", "appium"],
  // Mobile CI/CD
  ["codemagic", "bitrise", "eas", "xcode_cloud"],
  // App stores
  ["google_play", "app_store"],
  // Design systems for mobile
  ["material_design", "human_interface_guidelines"],
  // iOS package managers
  ["swift_package_manager", "cocoapods"],
  // Game engines
  ["unity", "unreal_engine", "godot", "gamemaker", "defold", "cocos_creator", "roblox_studio"],
  // Code-first game frameworks
  ["bevy", "monogame", "love2d", "raylib", "pygame"],
  // Web game engines
  ["phaser", "babylonjs", "threejs"],
  // 3D modelling
  ["blender", "maya", "autodesk_3ds_max", "houdini"],
  // Game audio middleware
  ["fmod", "wwise"],
  // Graphics APIs
  ["vulkan", "opengl", "directx", "webgl"],
  // Shading languages
  ["glsl", "hlsl"],
  // Version control for large files
  ["git_lfs", "perforce", "unity_version_control"],
  // Game networking
  ["netcode_for_gameobjects", "mirror", "photon", "nakama", "colyseus"],
  // PC game stores
  ["steam", "epic_games_store", "itch_io"],
  // 2D level editors
  ["tiled", "ldtk"],
  // JVM test frameworks
  ["junit", "testng"],
  // .NET test frameworks
  ["nunit", "xunit"],
  // API test automation
  ["rest_assured", "karate", "supertest", "requests", "restsharp"],
  // Accessibility checkers
  ["axe_core", "pa11y", "lighthouse"],
  // Visual testing
  ["percy", "chromatic", "applitools"],
  // Cloud device and browser labs
  ["browserstack", "sauce_labs", "lambdatest"],
  // Test management
  ["testrail", "qase"],
  // Code coverage
  ["jacoco", "istanbul", "coverage_py"],
  // API mocking
  ["wiremock", "msw"],
  // Microcontroller boards
  ["arduino", "esp32", "raspberry_pi_pico", "stm32", "nrf52"],
  // Python for microcontrollers
  ["micropython", "circuitpython"],
  // Embedded IDEs and SDKs
  ["arduino_ide", "platformio", "stm32cubeide", "esp_idf", "pico_sdk", "nrf_connect_sdk"],
  // Real-time operating systems
  ["freertos", "zephyr", "qnx"],
  // Build tools for C and C++
  ["cmake", "make"],
  // On-chip debugging
  ["openocd", "segger_jlink"],
  // Board-level buses
  ["uart", "i2c", "spi", "can_bus"],
  // Wireless for IoT
  ["wifi", "bluetooth", "lora", "zigbee", "matter"],
  // PCB design
  ["kicad", "easyeda", "altium"],
  // Embedded Linux builders
  ["yocto", "buildroot"],
  // Microcontroller simulators
  ["wokwi", "renode"],
  // Network operating systems
  ["cisco_ios", "junos", "routeros", "huawei_vrp", "arista_eos", "vyos", "openwrt"],
  // Network labs
  ["packet_tracer", "gns3", "eve_ng", "containerlab"],
  // Routing protocols
  ["ospf", "bgp"],
  // Firewalls
  ["pfsense", "opnsense", "fortigate", "nftables"],
  // VPN protocols
  ["wireguard", "openvpn", "ipsec"],
  // Network monitoring
  ["zabbix", "librenms", "prtg"],
  // Network automation in Python
  ["netmiko", "napalm", "nornir"],
  // Cloud virtual networks
  ["aws_vpc", "azure_vnet", "gcp_vpc"],
  // Kubernetes networking
  ["cilium", "calico"],
  // IP versions
  ["ipv4", "ipv6"],
];

const alternativesOf = (id: string) => [...new Set(ALTERNATIVE_GROUPS.filter((group) => group.includes(id)).flat())].filter((other) => other !== id);

const reverse = (relations: Relations, id: string) =>
  Object.keys(relations).filter((from) => relations[from].includes(id));

/** The non-empty groups for one technology; `key` is also the translation key. */
export function getRelations(id: string) {
  return [
    { key: "built_with", ids: BUILT_WITH[id] ?? [] },
    { key: "runs_on", ids: RUNS_ON[id] ?? [] },
    { key: "used_to_build", ids: reverse(BUILT_WITH, id) },
    { key: "runs_on_it", ids: reverse(RUNS_ON, id) },
    { key: "alternatives", ids: alternativesOf(id) },
  ].filter((group) => group.ids.length > 0);
}
