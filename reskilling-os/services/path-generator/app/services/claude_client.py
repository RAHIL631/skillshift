import os
import json
from typing import Dict, Any
from anthropic import AsyncAnthropic

# Need a valid key in the environment to function, fake it for local dev if missing
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "sk-ant-dummy-key")

# We use the recommended sonnet model for complex JSON structured output
CLAUDE_MODEL = "claude-3-5-sonnet-20241022" 

client = AsyncAnthropic(api_key=ANTHROPIC_API_KEY)

async def call_claude_for_path(prompt: str) -> Dict[str, Any]:
    """
    Calls the Anthropic Claude API to generate a structured learning path.
    Enforces JSON-only output via the system prompt.
    """
    
    system_prompt = (
        "You are an expert career transition coach and curriculum designer. "
        "You create evidence-based, practical learning paths for workforce reskilling. "
        "You always return valid JSON only. Never include markdown formatting block ticks like ```json. "
        "Just output the raw JSON string starting with { and ending with }."
    )
    
    try:
        response = await client.messages.create(
            model=CLAUDE_MODEL,
            max_tokens=4096,
            temperature=0.4, # Lower temperature for more consistent, structured output
            system=system_prompt,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        
        # Parse the JSON response
        raw_text = response.content[0].text.strip()
        
        # Sometimes LLMs still prepend markdown despite instructions
        if raw_text.startswith("```json"):
            raw_text = raw_text[7:]
        if raw_text.endswith("```"):
            raw_text = raw_text[:-3]
            
        return json.loads(raw_text.strip())
        
    except Exception as e:
        print(f"Error calling Claude API: {e}")
        # In a production app, we would raise a specific error to be caught by the background task
        raise
