# Scout: Spam Checker

## Purpose
Scout helps users check whether an SMS is spam and what to do next.

## Features
- Spam result with probability from a trained model
- Warning signs, link checks and safety advice
- "Ask Scout" chatbot
- Responsive website

## How it works
Website → n8n webhook → AI agent (Gemini) → MCP client → MCP server → tools
The check_message tool calls a FastAPI /process endpoint that runs the model.
The other three tools use rules inside n8n.

## Technologies
Python, PyTorch, scikit-learn, FastAPI, Cloudflare Tunnel, n8n, MCP, Gemini, React

## Dataset
600 messages, half spam and half normal: 400 real SMS and 200 made-up examples.

## How to run
1. Run the notebook in Colab with the dataset and copy the /process URL.
2. Import both n8n workflows, add the URL and your Gemini key, then publish.
3. Put your server URL and webhook URL in place of mine, then open the website.