# AI chat history

`claude-code-session.jsonl` is the raw Claude Code session in which this project
was built, exported unedited. Each line is one JSON event (a message, a tool call
or a tool result). Earlier parts of the conversation were automatically
summarised by Claude Code when it ran out of context; those summaries appear in
the file as they were.

Only these redactions were made:

- my email address → `[REDACTED-EMAIL]`
- the local seed admin password → `[REDACTED-TEST-PASSWORD]`

The file was exported before the last few messages of the session (the final
commit and push), so those are not included.

To skim the conversation text:

```bash
jq -r 'select(.type=="user" or .type=="assistant")
  | .message.content | if type=="string" then . else (.[] | select(.type=="text") | .text) end' \
  prompts/claude-code-session.jsonl
```
