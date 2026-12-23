/** Recommended places to learn, by technology id: official documentation first, without "https://". */
const RAW = `
go go.dev/learn go.dev/tour www.w3schools.com/go/index.php www.w3schools.in/go/tutorials
python docs.python.org/3/tutorial www.freecodecamp.org/learn www.w3schools.com/python/default.asp www.w3schools.in/python/tutorials
typescript www.typescriptlang.org/docs www.w3schools.com/typescript/index.php
javascript developer.mozilla.org/docs/Web/JavaScript javascript.info www.w3schools.com/js/default.asp www.w3schools.in/javascript/tutorials
html developer.mozilla.org/docs/Web/HTML web.dev/learn/html www.w3schools.com/html/default.asp www.w3schools.in/html/tutorials
css developer.mozilla.org/docs/Web/CSS web.dev/learn/css www.w3schools.com/css/default.asp www.w3schools.in/css3/tutorials
rust doc.rust-lang.org/book www.w3schools.com/rust/index.php
java dev.java/learn www.w3schools.com/java/default.asp www.w3schools.in/java/tutorials
c en.cppreference.com/w/c www.w3schools.com/c/index.php www.w3schools.in/c-programming/tutorials
cpp www.learncpp.com en.cppreference.com www.w3schools.com/cpp/default.asp www.w3schools.in/cplusplus/tutorials
csharp learn.microsoft.com/dotnet/csharp www.w3schools.com/cs/index.php www.w3schools.in/csharp/tutorials
fsharp learn.microsoft.com/dotnet/fsharp
php www.php.net/manual www.w3schools.com/php/default.asp www.w3schools.in/php/tutorials
ruby www.ruby-lang.org/en/documentation
kotlin kotlinlang.org/docs www.w3schools.com/kotlin/index.php
swift docs.swift.org/swift-book www.w3schools.com/swift/default.asp www.w3schools.in/swift/tutorials
dart dart.dev/learn www.w3schools.com/dart/index.php
scala docs.scala-lang.org
elixir hexdocs.pm/elixir
erlang www.erlang.org/doc
haskell www.haskell.org/documentation
lua www.lua.org/pil
perl perldoc.perl.org
r cran.r-project.org/manuals.html www.w3schools.com/r/default.asp www.w3schools.in/r-programming/tutorials
julia docs.julialang.org
zig ziglang.org/learn
clojure clojure.org/guides/getting_started
ocaml ocaml.org/docs
objective_c developer.apple.com/library/archive/documentation/Cocoa/Conceptual/ProgrammingWithObjectiveC
groovy groovy-lang.org/documentation.html
nim nim-lang.org/learn.html
crystal crystal-lang.org/reference
fortran fortran-lang.org/learn
cobol www.ibm.com/docs/en/cobol-zos
solidity docs.soliditylang.org
bash www.gnu.org/software/bash/manual www.w3schools.com/bash/index.php
sql sqlbolt.com www.w3schools.com/sql/default.asp www.w3schools.in/sql/tutorials
ada learn.adacore.com
carbon github.com/carbon-language/carbon-lang
gleam gleam.run/documentation
react react.dev/learn www.w3schools.com/react/default.asp www.w3schools.in/react/tutorials
nextjs nextjs.org/learn
vue vuejs.org/guide www.w3schools.com/vue/index.php www.w3schools.in/vuejs3/tutorials
angular angular.dev www.w3schools.com/angular/default.asp www.w3schools.in/angular/tutorials
svelte svelte.dev/tutorial
django docs.djangoproject.com www.w3schools.com/django/index.php
drf www.django-rest-framework.org
fastapi fastapi.tiangolo.com
flask flask.palletsprojects.com
gin gin-gonic.com/docs
spring_boot spring.io/guides
rails guides.rubyonrails.org
laravel laravel.com/docs www.w3schools.in/laravel/tutorials
express expressjs.com www.w3schools.in/express/tutorials
nestjs docs.nestjs.com
tailwindcss tailwindcss.com/docs
flutter docs.flutter.dev
react_native reactnative.dev/docs/getting-started
swiftui developer.apple.com/tutorials/swiftui
jetpack_compose developer.android.com/compose
i18next www.i18next.com
tanstack_query tanstack.com/query
zustand zustand.docs.pmnd.rs
zod zod.dev
axios axios-http.com/docs/intro
prisma www.prisma.io/docs
redux_toolkit redux-toolkit.js.org
react_router reactrouter.com
framer_motion motion.dev/docs
lodash lodash.com/docs
date_fns date-fns.org
d3 d3js.org
threejs threejs.org/manual
chartjs www.chartjs.org/docs
react_hook_form react-hook-form.com
swr swr.vercel.app
mui mui.com/material-ui/getting-started
socket_io socket.io/docs
mongoose mongoosejs.com/docs
typeorm typeorm.io
sequelize sequelize.org
sqlalchemy docs.sqlalchemy.org
pydantic docs.pydantic.dev
celery docs.celeryq.dev
hibernate hibernate.org/orm/documentation
tokio tokio.rs/tokio/tutorial
serde serde.rs
gorm gorm.io/docs
alamofire github.com/Alamofire/Alamofire
kingfisher github.com/onevcat/Kingfisher
snapkit github.com/SnapKit/SnapKit
rxswift github.com/ReactiveX/RxSwift
realm github.com/realm/realm-swift
lottie airbnb.io/lottie
tca github.com/pointfreeco/swift-composable-architecture
swift_nio github.com/apple/swift-nio
numpy numpy.org/learn www.w3schools.com/python/numpy/default.asp
pandas pandas.pydata.org/docs/getting_started www.w3schools.com/python/pandas/default.asp
scikit_learn scikit-learn.org/stable/user_guide.html
langchain docs.langchain.com
keras keras.io/guides
opencv docs.opencv.org
scipy docs.scipy.org/doc/scipy www.w3schools.com/python/scipy/index.php
onnx onnx.ai
polars docs.pola.rs
spacy course.spacy.io
nginx nginx.org/en/docs
apache httpd.apache.org/docs
caddy caddyserver.com/docs
tomcat tomcat.apache.org
haproxy docs.haproxy.org
kafka kafka.apache.org/documentation
rabbitmq www.rabbitmq.com/tutorials
traefik doc.traefik.io/traefik
envoy www.envoyproxy.io/docs
postgresql www.postgresql.org/docs www.w3schools.com/postgresql/index.php
mysql dev.mysql.com/doc www.w3schools.com/mysql/default.asp www.w3schools.in/mysql/tutorials
mariadb mariadb.com/kb
sqlite sqlite.org/docs.html www.w3schools.com/sqlite/default.asp
mongodb learn.mongodb.com www.w3schools.com/mongodb/index.php www.w3schools.in/mongodb/tutorials
redis redis.io/docs
clickhouse clickhouse.com/docs
tarantool www.tarantool.io/en/doc
elasticsearch www.elastic.co/docs
oracle_database docs.oracle.com/en/database
sql_server learn.microsoft.com/sql
db2 www.ibm.com/docs/en/db2
firebird firebirdsql.org/en/documentation
cockroachdb www.cockroachlabs.com/docs
duckdb duckdb.org/docs
snowflake docs.snowflake.com
cassandra cassandra.apache.org/doc
dynamodb docs.aws.amazon.com/dynamodb
valkey valkey.io/topics
couchdb docs.couchdb.org
firestore firebase.google.com/docs/firestore
neo4j neo4j.com/docs
influxdb docs.influxdata.com
supabase supabase.com/docs
docker docs.docker.com/get-started www.w3schools.in/docker/tutorials
kubernetes kubernetes.io/docs/tutorials
git git-scm.com/book learngitbranching.js.org www.w3schools.com/git/default.asp www.w3schools.in/git/tutorials
nodejs nodejs.org/en/learn www.w3schools.com/nodejs/default.asp www.w3schools.in/nodejs/tutorials
deno docs.deno.com
bun bun.sh/docs
vite vite.dev/guide
gradle docs.gradle.org
prometheus prometheus.io/docs
grafana grafana.com/tutorials
terraform developer.hashicorp.com/terraform/tutorials
ansible docs.ansible.com
jenkins www.jenkins.io/doc
istio istio.io/latest/docs
wireshark www.wireshark.org/docs
wireguard www.wireguard.com/quickstart
openvpn openvpn.net/community-resources
openssh www.openssh.com/manual.html
jupyter docs.jupyter.org
mlflow mlflow.org/docs/latest
selenium www.selenium.dev/documentation
playwright playwright.dev/docs/intro www.w3schools.com/playwright/index.php
cypress docs.cypress.io
jest jestjs.io/docs/getting-started
junit docs.junit.org
pytest docs.pytest.org
jmeter jmeter.apache.org/usermanual
spark spark.apache.org/docs/latest
airflow airflow.apache.org/docs
dbt docs.getdbt.com
arduino docs.arduino.cc
raspberry_pi www.raspberrypi.com/documentation www.w3schools.com/nodejs/nodejs_raspberrypi.asp
http developer.mozilla.org/docs/Web/HTTP www.w3schools.in/http/tutorials
tcp_ip www.rfc-editor.org/rfc/rfc9293
dns www.cloudflare.com/learning/dns/what-is-dns
rest restfulapi.net www.w3schools.in/restful-web-services/tutorials
graphql graphql.org/learn
grpc grpc.io/docs
oauth oauth.net/2
android developer.android.com/courses www.w3schools.in/android/tutorials
tensorflow www.tensorflow.org/tutorials www.w3schools.in/tensorflow/tutorials
aws docs.aws.amazon.com www.w3schools.com/aws/index.php
power_bi learn.microsoft.com/power-bi www.w3schools.com/powerbi/index.php
windows learn.microsoft.com/windows www.w3schools.in/microsoft-windows/tutorials
sass sass-lang.com/guide www.w3schools.com/sass/default.asp www.w3schools.in/scss/tutorials
bootstrap getbootstrap.com/docs www.w3schools.com/bootstrap5/index.php www.w3schools.in/bootstrap4/tutorials
jquery learn.jquery.com www.w3schools.com/jquery/default.asp www.w3schools.in/jquery/tutorials
angularjs docs.angularjs.org/tutorial www.w3schools.com/angularjs/default.asp
matplotlib matplotlib.org/stable/tutorials www.w3schools.com/python/matplotlib_intro.asp www.w3schools.in/matplotlib/tutorials
xml www.w3.org/XML www.w3schools.com/xml/default.asp www.w3schools.in/xml/tutorials
json www.json.org www.w3schools.com/js/js_json_intro.asp www.w3schools.in/json/tutorials
jsp jakarta.ee/specifications/pages www.w3schools.in/jsp/tutorials
mojo docs.modular.com/mojo www.w3schools.in/mojo/tutorials
wordpress learn.wordpress.org www.w3schools.in/wordpress/tutorials
excel support.microsoft.com/excel www.w3schools.com/excel/index.php
google_sheets support.google.com/docs www.w3schools.com/googlesheets/index.php
blockchain ethereum.org/developers/docs www.w3schools.in/blockchain/tutorials
npm docs.npmjs.com
eslint eslint.org/docs/latest
prettier prettier.io/docs
vitest vitest.dev/guide
github docs.github.com/get-started skills.github.com
chrome_devtools developer.chrome.com/docs/devtools
lighthouse developer.chrome.com/docs/lighthouse/overview
wcag www.w3.org/WAI/fundamentals developer.mozilla.org/docs/Web/Accessibility www.w3schools.com/accessibility/index.php
testing_library testing-library.com/docs
pnpm pnpm.io/motivation
webpack webpack.js.org/concepts
storybook storybook.js.org/tutorials
nuxt nuxt.com/docs/getting-started/introduction
astro docs.astro.build
less lesscss.org/features
stylus stylus-lang.com/docs
postcss postcss.org/docs
bulma bulma.io/documentation
foundation get.foundation/sites/docs
unocss unocss.dev/guide
pico_css picocss.com/docs
styled_components styled-components.com/docs
emotion emotion.sh/docs/introduction
vanilla_extract vanilla-extract.style/documentation
ant_design ant.design/docs/react/introduce
chakra_ui chakra-ui.com/docs
mantine mantine.dev/getting-started
shadcn_ui ui.shadcn.com/docs
radix_ui www.radix-ui.com/primitives/docs/overview/introduction
headless_ui headlessui.com
daisyui daisyui.com/docs/intro
vuetify vuetifyjs.com/en/getting-started/installation
angular_material material.angular.dev/guide/getting-started
primevue primevue.org/introduction
github_pages docs.github.com/pages
firebase firebase.google.com/docs/hosting
aws_amplify docs.amplify.aws
render render.com/docs
railway docs.railway.com
fly_io fly.io/docs
vue_test_utils test-utils.vuejs.org/guide
jasmine jasmine.github.io/pages/getting_started.html
msw mswjs.io/docs
jsdom github.com/jsdom/jsdom
happy_dom github.com/capricorn86/happy-dom/wiki
solid docs.solidjs.com
preact preactjs.com/tutorial
qwik qwik.dev/docs
lit lit.dev/tutorials
alpine_js alpinejs.dev/start-here
htmx htmx.org/docs
ember_js guides.emberjs.com
pinia pinia.vuejs.org/introduction.html
rxjs rxjs.dev/guide/overview
ngrx ngrx.io/guide/store
jotai jotai.org/docs/introduction
mobx mobx.js.org/getting-started
gsap gsap.com/resources/get-started
immer immerjs.github.io/immer
firefox_devtools firefox-source-docs.mozilla.org/devtools-user
gitlab docs.gitlab.com
bitbucket support.atlassian.com/bitbucket-cloud
yarn yarnpkg.com/getting-started
stylelint stylelint.io/user-guide/get-started
biome biomejs.dev/guides/getting-started
husky typicode.github.io/husky/get-started.html
esbuild esbuild.github.io/getting-started
rollup rollupjs.org/introduction
swc swc.rs/docs/getting-started
babel babeljs.io/docs
parcel parceljs.org/docs
turbopack nextjs.org/docs/app/api-reference/turbopack
apollo_client www.apollographql.com/docs/react
urql nearform.com/open-source/urql/docs
trpc trpc.io/docs
yup github.com/jquense/yup
valibot valibot.dev/guides/introduction
dexie dexie.org/docs
gitea docs.gitea.com
forgejo forgejo.org/docs/latest
codeberg docs.codeberg.org
sourcehut man.sr.ht
azure_devops learn.microsoft.com/azure/devops
gitee gitee.com/help
gogs gogs.io/docs
sourceforge sourceforge.net/p/forge/documentation
launchpad help.launchpad.net
redux redux.js.org/tutorials/essentials/part-1-overview-concepts
vuex vuex.vuejs.org
ngxs www.ngxs.io
akita github.com/salesforce/akita
elf ngneat.github.io/elf
effector effector.dev/en/introduction/installation
easy_peasy easy-peasy.dev/docs/tutorials/quick-start.html
rematch rematchjs.org/docs
pullstate lostpebble.github.io/pullstate
hookstate hookstate.js.org/docs/getting-started
overmind overmindjs.org
cerebral cerebraljs.com/docs
baobab github.com/Yomguithereal/baobab
recoil recoiljs.org/docs/introduction/getting-started
reatom www.reatom.dev
nanostores github.com/nanostores/nanostores
mobx_state_tree mobx-state-tree.js.org/intro/welcome
valtio valtio.dev/docs/introduction/getting-started
legend_state legendapp.com/open-source/state
preact_signals preactjs.com/guide/v10/signals
tanstack_store tanstack.com/store/latest/docs/overview
signia signia.tldraw.dev
xstate stately.ai/docs/xstate
robot thisrobot.life
zag_js zagjs.com/overview/introduction
relay relay.dev/docs
rxdb rxdb.info/quickstart.html
electricsql electric-sql.com/docs/intro
zero zero.rocicorp.dev/docs/introduction
replicache doc.replicache.dev
nuqs nuqs.dev/docs
tanstack_form tanstack.com/form/latest/docs/overview
formik formik.org/docs/overview
`;

const LINKS = new Map(
  RAW.trim()
    .split("\n")
    .map((line) => {
      const [id, ...paths] = line.split(" ");
      return [id, paths.map((path) => `https://${path}`)] as const;
    }),
);

export const LEARNABLE_IDS: readonly string[] = [...LINKS.keys()];

export const getLearningLinks = (id: string): readonly string[] => LINKS.get(id) ?? [];
