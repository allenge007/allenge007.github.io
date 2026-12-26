## A coding environment for each student

A lab can lose a lot of time to different compiler versions, failed installs and conflicting permissions on a shared server. Staff also need to know whose environment is running, how much time remains, which assignments are in and whether the cluster has room.

Students signed in to code-server in a browser. Staff could create accounts, change time allowances and control multiple environments at once. Redis held state, workers managed containers and a mock or Kubernetes adapter handled cluster operations. Task management got as far as a page layout.

## Students, instructors and the cluster

<figure>
  <img src="/project-media/yatcc-se/architecture.png" alt="YatCC-SE architecture" loading="lazy">
  <figcaption>Student and admin pages and the admin terminal connect to their respective services. Redis links accounts, quotas and status. Kubernetes hosts a separate code-server and sshd environment for each student.</figcaption>
</figure>

Students could sign in, edit profiles and passwords, start, stop and enter their spaces, and check time left. Staff could add students individually or in bulk, delete accounts, change quotas and start or stop spaces in batches. The task manager and space overview were unfinished. Administrators also had an SSH interface for batch operations.

Two Python services used Flask-OpenAPI3 and Pydantic to describe interfaces and generate Swagger docs. The student API only covered the caller’s own space. The admin API could read and update all students’ records.

## How time allowances work

State included the URL, status, allowance, time used and the latest start, stop, activity and check times. A quota check preceded startup. A watcher accumulated runtime and requested a stop at the limit. The admin keepalive route and core `keep_alive()` were empty.

The Kubernetes adapter handled Deployments, Services, logs, port forwarding, suspension, resumption and cleanup. Stopping scaled replicas to zero. Restarting restored them and updated CPU, memory and environment settings. Files depended on the same node’s `hostPath`. We had no persistent volume claims or per-student storage limits. The mock adapter used the same interface for local development.

The `asyncio` workers created, started, stopped and monitored spaces off the web request path. Redis shared account, quota and lifecycle state across the two APIs and workers.

## A simulated student sign-in

The screenshots came from Vite development mode with MSW handling mock sign-in, profile and status requests. The pictures follow the theme switch on this site.

The dashboard displayed status, a link, a masked password and remaining time, with start, refresh and stop controls. The student build processed **1,486 modules** with a roughly 299 KB entry bundle (107 KB compressed). The admin build processed **1,526 modules** with a 237 KB entry (87 KB compressed).

Vue warned about string values for `hideAfter`, `strokeWidth` and `width`. Element Plus expected numbers. The page still opened.

## Build and API test records

| Check | Result | Scope |
| --- | ---: | --- |
| Python `compileall` | Passed | Bytecode compilation |
| Student type check and Vite | Passed | 1,486 modules, 299.49 kB / gzip 107.34 kB |
| Admin type check and Vite | Passed | 1,526 modules, 237.01 kB / gzip 86.96 kB |
| Focused student API | 7/7 | Sign-in, profile and main space operations |
| Core student tests | 8/9 | Test stub and MockCluster state disagreed |
| Focused admin API | 6/11 | Assumptions about 3 ms transitions, shared state and Redis SCAN order |

Dependency declarations missed `redis` and `flask-openapi3`. The test Redis instance listened on TCP while core tests expected a Unix socket. After isolating the test configuration we also found a mismatch in the state enum. `PENDING` was saved as an unrecognized `pending`, which came back as `error`.

## What worked

| Layer | Implementation |
| --- | --- |
| Student UI | Vue 3, TypeScript, Vite, Element Plus and UnoCSS. Sign-in, profile, time and space controls, MSW and two themes |
| Admin UI | Account management, batch imports and group actions. Task management and space overview unfinished |
| APIs | Student profile and space operations, admin account management, batch actions, quotas and OpenAPI docs |
| State and execution | Redis, asyncio workers, runtime and quota records |
| Cluster | Mock and Kubernetes adapters for deployments, services, logs, suspension, resumption and cleanup |
| Runtime | code-server and sshd with CPU and memory limits and separate host paths. No PVCs, storage quotas or cross-node recovery |

## Why we still call it a prototype

The admin keepalive, task interactions, storage enforcement, HTTPS and production setup were incomplete. Probe and Redis integrity checks existed outside the running path. One LoadBalancer per student could be expensive and consume many addresses. Node-local storage limited recovery. Development defaults, fixed secrets and floating image tags also needed attention.

<div class="project-callout"><strong>Scope</strong>The main student, admin and cluster flow was demonstrable. Monitoring, quota consistency, permission review, HTTPS and testing under a real class load remained open.</div>

Other gaps included reliable time accounting, task submission and grading, integration tests with real Redis and Kubernetes instances, recovery drills, UI type warnings and measurements from startup to a usable environment.
