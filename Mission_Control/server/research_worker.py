import sys
import time
import os
import uuid

def main():
    if len(sys.argv) < 2:
        print("Error: Missing query argument")
        sys.exit(1)
        
    query = sys.argv[1]
    
    # Path is Obsidian_Vault/Market_Intelligence
    vault_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../Obsidian_Vault/Market_Intelligence'))
    
    print(f"Research Agent started synthesis for: {query}")
    time.sleep(2) # Simulate LLM API delay
    
    task_id = str(uuid.uuid4())[:8]
    filename = f"Intelligence_{task_id}.md"
    filepath = os.path.join(vault_path, filename)
    
    content = f"""# Market Intelligence Report
**Query:** {query}
**Synthesized via:** LLM Research Worker Mock (Gemini Pro)

## Executive Summary
This report aggregates the latest strategic trends regarding '{query}'.

1. High adoption of Agentic OS architectures.
2. Glassmorphic UI remains highly engaging for investor-ready dashboards.
3. Decoupling deployment from UI state is a recognized best practice.

## Action Items
- Monitor competitor deployments.
- Validate safety protocols before production ship.
"""

    os.makedirs(vault_path, exist_ok=True)
    with open(filepath, 'w') as f:
        f.write(content)
        
    print(f"Successfully wrote intelligence to {filename}")

if __name__ == "__main__":
    main()
