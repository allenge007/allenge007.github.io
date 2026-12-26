## Why I wanted this in the shell

My code, logs and command output were already in a terminal. A Unix pipe lets the previous command pass text to stdin. I add an instruction and read the reply in the same window.

```bash
git diff | ag nomemory "Review this patch and list risks"
ag -v r1 new "Explain the borrow checker step by step"
ag continue "Turn the previous explanation into a checklist"
```

A direct query or `nomemory` handles a one-off task. `new` starts with an empty context and saves a conversation. `continue` loads the latest history, adds one turn and writes a new timestamped file.

The illustration follows the actual help text and supported pipe and R1 commands. It switches between light and dark themes and shows no simulated API reply.

## Four modules behind a request

| Module | Responsibility |
| --- | --- |
| `main.rs` | clap arguments, stdin, request construction, HTTP, SSE output and conversation modes |
| `config.rs` | `config.toml`, API key and default system prompt |
| `history.rs` | Finding, reading, saving and deleting timestamped JSON histories |
| `models.rs` | Messages, request bodies, tool calls and streaming deltas |

The program parses the query, model alias, temperature and command. It reads all non-interactive stdin, combines it with the query, loads history when appropriate and adds the default system prompt. It then posts to the fixed DeepSeek Chat Completions endpoint and prints incoming chunks. Successful stateful turns go to `~/.config/deepseek/histories/YYYYMMDDHHMMSS.json`.

Requests use `deepseek-chat` or `deepseek-reasoner`, `max_tokens=2048`, `stream=true` and `include_usage=true`. Arbitrary compatible gateways aren’t supported.

## What the binary accepts

The arm64 release build was about **5.7 MiB**. Here is its help output.

```text
Usage: deepseek_cli [OPTIONS] [query] [COMMAND]

Commands:
  new         New conversation
  continue    Resume last conversation
  nomemory    Memoryless mode
  set_api     Set API Key
  set_prompt  Set System Prompt

Options:
  -v, --version <version>          Model version (r1 for deepseek-reasoner)
  -t, --temperature <temperature>  Temperature (default 1.0)
  -h, --help                       Print help
```

The README mentioned `-V`, but the binary had no such flag. `--version` selected a model and required a value. The documented temperature range of 0–2 wasn’t enforced. Only the exact alias `r1` selected the reasoner. Everything else fell back to `deepseek-chat`.

`new` leaves old files intact. Even with input from a pipe, the CLI still needs a query.

## Streaming and R1 reasoning

`process_stream()` reads Reqwest’s `bytes_stream()` and parses SSE deltas starting with `data: `. For R1 it prints `reasoning_content` and adds a separator when regular `content` arrives. The standard model only prints the answer. On a TTY a spinner runs until the first chunk arrives.

Three temporary tests exposed three limitations.

1. **Split events.** The parser has no carry-over buffer. If JSON straddles two chunks, the first part fails to parse and the second lacks the prefix. The delta disappears silently.
2. **Mixed history.** R1 reasoning and the answer are stored together. `continue` resends both as a normal assistant message.
3. **Unfiltered files.** An unrelated file that sorts last can be treated as the latest conversation and marked for deletion on a successful resume.

<div class="project-callout"><strong>Open issues</strong>The parser needs to buffer incomplete events, history needs separate fields for reasoning and answers, and the index needs to validate session files.</div>

## Configuration and local data

Configuration stored a plaintext `api_key` and optional `default_prompt`. The recorded file mode was `644`. Passing a key as an argument could leave it in shell history or process listings. Saved conversations could include code, logs, personal information and system prompts.

A malformed TOML file could cause a panic during a query. `set_prompt` could overwrite it with a configuration containing an empty key. Safer writes would preserve the original on parse failure, tighten permissions and replace the file atomically.

## Build and test status

`cargo build --release --locked` and `cargo test --locked` finished, but the latter ran **zero repository tests**. `cargo fmt --check` failed. Strict Clippy reported about 15 issues, including redundant imports, matches and borrows, and dynamic messages to `expect`.

The three temporary checks still hadn’t made it into the repository.

## Plans still on paper

The configurable endpoint design covered `base_url`, `default_model`, `-m/--model`, V4 aliases, precedence and third-party gateway checks. None had reached the implementation.

Stream framing, error handling, tests and protection of local data remain open issues in this prototype.
