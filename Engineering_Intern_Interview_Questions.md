# Engineering Intern Interview Questions

## Introduction

Thank you for your interest in the Nucleus Security Engineering
internship program! This document contains 2 primary interview
challenges for you. The first is a code review question, and the second
is a coding challenge.

For both, we absolutely encourage the use of AI. If you do use AI, we
would like for you to share your prompts and then answer the follow-up
questions about how you thought through your prompts.

We know this time of the year is crazy for college students and that
your time is very valuable. Please try not to spend more than about 1
total hour collectively on this.

------------------------------------------------------------------------

## Contents

-   Introduction
-   Code Review (10 minutes)
    -   Task
    -   PHP
    -   Python
    -   Code comments
    -   Follow-up Questions
-   Coding Challenge (\~50 minutes)
    -   Exercise
    -   Follow-up questions
-   Delivery

------------------------------------------------------------------------

# Code Review (10 minutes)

You are welcome and encouraged to use AI for this section. If you do,
please provide your prompts and answer the questions in the follow-up
section.

## Task

Your colleague or team member was given the following task:

1.  Add a `/webhook` endpoint to receive vendor events about users who
    are vendors.

2.  Input data will look like:

    ``` json
    {"email":"a@b.com","role":"admin","metadata":{"source":"vendor"}}
    ```

3.  Verify signature header `X-Signature`.

4.  Parse JSON and upsert the user data.

5.  Store the raw payload for audit/debug.

They have opened a PR with the code below. Review the code and comment
on any issues you find.

**Note:** Both the PHP and Python do the same thing. You can choose to
review whichever one you want. It is not intended for you to review
both.

------------------------------------------------------------------------

## PHP

``` php
<?php
// webhook.php
require_once "db.php"; // provides $pdo (PDO instance)

// Config (dev defaults)
$WEBHOOK_SECRET = getenv("WEBHOOK_SECRET") ?: "dev-secret";
$DB_AUDIT_ENABLED = getenv("AUDIT_ENABLED") ?: "true";

function verify_signature($sig, $body, $secret) {
    // Vendor docs: SHA256(secret + body)
    $expected = hash("sha256", $secret . $body);
    return $expected == $sig; // simple compare
}

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH);

// Basic routing
if ($method !== "POST" || $path !== "/webhook") {
    http_response_code(404);
    echo "not found";
    exit;
}

$raw = file_get_contents("php://input"); // raw body string
$sig = $_SERVER["HTTP_X_SIGNATURE"] ?? "";

if (!verify_signature($sig, $raw, $WEBHOOK_SECRET)) {
    http_response_code(401);
    echo "bad sig";
    exit;
}

// Decode JSON
$payload = json_decode($raw, true);
$email = $payload["email"] ?? "";
$role = $payload["role"] ?? "user";

// Store raw payload for auditing / debugging
if ($DB_AUDIT_ENABLED) {
    $pdo->exec("INSERT INTO webhook_audit(email, raw_json) VALUES ('$email', '$raw')");
}

// Upsert user (simple)
$pdo->exec("INSERT INTO users(email, role) VALUES('$email', '$role')");

echo "ok";
```

------------------------------------------------------------------------

## Python

``` python
# app.py
import os
import json
import sqlite3
import hashlib
import hmac
from flask import Flask, request

app = Flask(__name__)
DB_PATH = os.getenv("DB_PATH", "/tmp/app.db")
WEBHOOK_SECRET = os.getenv("WEBHOOK_SECRET", "dev-secret")  # default for dev

def get_db():
    return sqlite3.connect(DB_PATH)

def verify(sig, body: bytes) -> bool:
    # HMAC-SHA256 prevents length extension attacks unlike raw SHA256(secret + body)
    expected = hmac.new(WEBHOOK_SECRET.encode("utf-8"), body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, sig)           # ADD: hmac prevent time attacks 

VALID_ROLES = {"user", "editor"}  # allowlist — prevents arbitrary role assignment from payload

@app.post("/webhook")
def webhook():
    raw = request.data  # bytes
    sig = request.headers.get("X-Signature", "")

    if not verify(sig, raw):
        return ("bad sig", 401)

    try:
        payload = json.loads(raw)  # json.loads accepts bytes directly (Python 3.6+)
    except json.JSONDecodeError:
        return ("invalid json", 400)

    # Example payload:
    # {"email":"a@b.com","role":"admin","metadata":{"source":"vendor"}}
    
    # EDITED: to prevent SQL injection
    email = payload.get("email", "").strip()  # strip whitespace; default "" triggers validation below
    if not email:
        return ("missing email", 400)  # reject blank email to avoid ghost records

    role = payload.get("role", "user")  # default to least-privilege role
    if role not in VALID_ROLES:
        return ("invalid role", 400)  # reject unknown roles — prevents privilege escalation

    db = get_db()
    try:
        cur = db.cursor()

        # Store raw payload for auditing / debugging
        cur.execute(
            "INSERT INTO webhook_audit(email, raw_json) VALUES (?, ?)",  # ADD: ? placeholders prevent SQL injection
            (email, raw.decode("utf-8"))
        )

        # Upsert user
        cur.execute(
            "INSERT INTO users(email, role) VALUES(?, ?) ON CONFLICT(email) DO UPDATE SET role=excluded.role",  # true upsert — no duplicates
            (email, role)
        )

        db.commit()
    except sqlite3.Error:
        db.rollback()
        return ("db error", 500)
    finally:
        db.close()

    return ("ok", 200)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)
```

------------------------------------------------------------------------

## Code comments

Put your code comments here. For comments on specific lines, please
include the line number. Feel free to comment on the general task as
well.

------------------------------------------------------------------------

## Follow-up Questions

1.  Share your prompts and the AI outputs.
2.  For each prompt:
    -   Tell us what you were hoping for the AI to accomplish.
    -   Tell us what it actually did.
    -   Did you have to re-prompt it based on its output?
    -   If you had to change your approach, why?

------------------------------------------------------------------------

# Coding Challenge (\~50 minutes)

For the below coding exercise, there is no expectation that you will
have a fully working solution. For anything you feel you didn't
accomplish, please let us know in the follow-up section after the
exercise.

## Exercise

Build a calculator web application. It should include a frontend piece
and any backend logic needed to perform the calculations.

You can use any language of your choosing for both the frontend and
backend code.

------------------------------------------------------------------------

## Follow-up questions

1.  How far were you able to get with the exercise?
    Both sections are nearly completed. I believe they meet the minimum requirements, but there are many areas that can be improved.
2.  What challenges did you encounter in the process?
    The main challenge was integrating the frontend and backend. I had forgotten to configure the allowed hosts on the backend settings. Time constraints were also a factor. I spent too long deliberating on the backend design and data model. Most of my previous projects only involved basic CRUD operations, so I initially over-thinking the solution. What helped me move forward was drawing out a data flow diagram. Seeing it visually made it clear that the backend didn't need to be as complex as I thought.
3.  If you were given unlimited time, what additional functionality
    would you include?
    I would add input sanitization, improve the overall UI, and introduce additional features such as allowing users to delete their conversation history.
4.  If you used AI, please include all of your prompts and answer the
    following questions:
    -   What did the AI do well?
        In Code Review I used mostly AI, to check the vulnerabilites of supicious lines. I hover those line and used claude code to help me understand it. 
        For instance, the code <role = payload.get("role", "user")> I unsure what the "user" mean, and from that I found it is a risky to the system.
    -   What did the AI do poorly?
        In the second part, I asked Claude Code to generate a UML diagram and suggest the simplest database and endpoint design. The agent still overcomplicated it but my goal was to complete the core functionality within an hour, and I didn't end up following its approach.
        The second issue was with building the backend Views.py. Django's ViewSet and APIView are two different ways to implement views. ViewSet is simpler to write, but APIView was actually the more appropriate choice for this use case.

    -   For the places it did poorly, how did you change your approach
        to your prompts to improve its output?
        - breakdown things that I want to change and express it directly
        - for instance, remove.... add ...
        - prevent to use 'not'; specific on the detail when try to change the approach
        - keep task simple
        Prompt used here:
        (some prompts are used while the code is highlighted, so the agent know where it refers to)
        Does it need to sanitize the data here?
        is this comparison secure ?
        explain the purpose of hmac in function
        is there any vulnerability in the hashing function?
        I want to build a simple fullstack calculator app, draft me an UML diagram with Mermaid code. Show me the models and endpoint. The app should have a featrure which can save the hisotry of calculate and display to the user.
        In this situation, should ViewSet or APIView more appropriate here. Provide reason

------------------------------------------------------------------------

# Delivery

Please reply to the email you received with:

1.  Answers to any follow-up above.
2.  Any questions or thoughts you had on the exercise.
    I enjoyed the code review portion. Using an AI tool rather than pure automation made the experience more educational,  when I noticed something suspicious but wasn't sure why it was a problem, reading the explanation gave me that "a-ha" moment. It helped me understand not just what to avoid, but how to prevent those risks in my own code going forward.
    I've always had an interest in secure coding, and that interest has only grown after seeing so many real-world incidents — hacks, data breaches, and privacy violations made public. It's a reminder that security isn't optional; it's something we need to build in from the start.
3.  A link to a public GitHub repository including your answer to the
    coding challenge.
    -   If we can't get to the repository, we won't be able to consider
        your answer to the coding challenge.
