"""Independent readback of synthetic wake traces; no model inference or verdict."""
import argparse, json, re
from pathlib import Path

def verify(events, relay=None):
    sent=[e["msg"] for e in events if e["dir"]=="out" and e["msg"].get("method")=="turn/start"]
    if len(sent)!=2: return {"verified":False,"reason":"two_turn_requests_required"}
    requests=[m["params"] for m in sent]
    thread=requests[0]["threadId"]
    context=requests[0]["input"][0]["text"]
    match=re.search(r"Remember code ([a-f0-9]{8})\.",context)
    if not match: return {"verified":False,"reason":"missing_context_nonce"}
    expected=match.group(1)
    if relay is not None:
        nonce=relay.get("nonce","")
        if relay.get("sender")!="macos" or not re.fullmatch(r"[a-f0-9]{16}",nonce) or nonce not in requests[1]["input"][0]["text"]:
            return {"verified":False,"reason":"unbound_relay"}
        expected+=":"+nonce
    received=[e["msg"] for e in events if e["dir"]=="in"]
    starts=[m["params"] for m in received if m.get("method")=="turn/started"]
    done=[m["params"] for m in received if m.get("method")=="turn/completed"]
    ids=[m.get("turn",{}).get("id") for m in done]
    same=all(x.get("threadId")==thread for x in starts+done) and requests[1]["threadId"]==thread
    distinct=len(ids)==2 and None not in ids and len(set(ids))==2
    status=all(m.get("turn",{}).get("status")=="completed" for m in done)
    exact=distinct and any(m.get("method")=="item/completed" and m.get("params",{}).get("turnId")==ids[1] and m["params"].get("item",{}).get("type")=="agentMessage" and m["params"]["item"].get("text","").strip()==expected for m in received)
    tools=[m for m in received if m.get("method")=="item/started" and m.get("params",{}).get("item",{}).get("type") in {"commandExecution","mcpToolCall","webSearch","fileChange"}]
    second_index=next(i for i,e in enumerate(events) if e["msg"] is sent[1])
    first_done_index=next((i for i,e in enumerate(events) if done and e["msg"].get("method")=="turn/completed" and e["msg"].get("params")==done[0]),-1)
    ordered=0<=first_done_index<second_index
    return {"verified":len(starts)==2 and distinct and same and status and exact and not tools and ordered,"ordered_completion_before_event":ordered,"same_thread":same,"distinct_completed_turns":distinct and status,"exact_oracle":exact,"tool_events":len(tools),"relay_bound":relay is not None}
def main():
    p=argparse.ArgumentParser()
    p.add_argument("batch",type=Path)
    a=p.parse_args()
    events=[json.loads(line) for line in (a.batch/"events.jsonl").read_text(encoding="utf-8").splitlines()]
    file=a.batch/"relay-event.json"
    relay=json.loads(file.read_text()) if file.exists() else None
    r=verify(events,relay)
    print(json.dumps(r))
    return 0 if r["verified"] else 1
if __name__=="__main__": raise SystemExit(main())