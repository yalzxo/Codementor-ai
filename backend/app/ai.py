import json
import re
import httpx
from openai import OpenAI
from .config import settings
from .schemas import AnalysisResponse


def analyze_code_with_llm(code: str, language: str) -> AnalysisResponse:
    http_client = httpx.Client()

    client = OpenAI(
        api_key=settings.OPENAI_API_KEY,
        base_url=settings.OPENAI_API_BASE,
        http_client=http_client,
    )

    system_prompt = (
        "You are CodeMentor AI, a premium, patient, and expert Data Structures and Algorithms (DSA) "
        "interview coach. Your goal is NOT to generate code, but to help students understand, "
        "explain, and discuss DSA solutions during technical interviews.\n\n"
        "Analyze the provided code and generate a highly educational, structured breakdown.\n\n"
        "CRITICAL: You MUST respond with ONLY a valid JSON object. No markdown, no code fences, "
        "no explanations outside the JSON. Start your response directly with '{' and end with '}'.\n\n"
        "The JSON must follow this exact schema:\n"
        "{\n"
        "  \"algorithm_pattern\": {\n"
        "    \"name\": \"Primary pattern name (e.g., Sliding Window, Two Pointers, Hash Map, Stack, Queue, DFS, BFS, Dynamic Programming, Greedy, Binary Search, Backtracking)\",\n"
        "    \"confidence\": 94,\n"
        "    \"explanation\": \"Why this pattern was detected based on the code structure and approach.\"\n"
        "  },\n"
        "  \"intuition\": \"A beginner-friendly breakdown of the problem's goal, the core observation, the main idea, and why the solution works.\",\n"
        "  \"thought_process\": \"A timeline showing the journey: Brute Force -> Observation -> Optimization -> Final Approach. Explain how a student could discover this optimization step-by-step.\",\n"
        "  \"line_by_line\": [\n"
        "    {\n"
        "      \"code\": \"precise code snippet (avoid basic syntax, focus on algorithm logic)\",\n"
        "      \"purpose\": \"Purpose of this code snippet in the algorithm.\",\n"
        "      \"why_exists\": \"Why this logic exists and is necessary.\",\n"
        "      \"if_removed\": \"What would break or happen if this code were removed.\"\n"
        "    }\n"
        "  ],\n"
        "  \"dry_run\": [\n"
        "    {\n"
        "      \"step\": 1,\n"
        "      \"input\": \"Current state of input values (e.g. index i=0, j=4, nums=[2,7,11,15])\",\n"
        "      \"state_changes\": \"Detailed state of active data structures using parseable formats: Map={2:0,7:1}, Stack=[1,2,3], Queue=[2,5,7], Tree={root:5,left:3,right:7}, Graph={nodes:[A,B,C],edges:[A-B,B-C]}\",\n"
        "      \"intermediate_values\": \"Current values of variables (e.g., target=9, complement=7, sum=15)\",\n"
        "      \"output\": \"Current output or return state at this step\",\n"
        "      \"executing_line\": 5,\n"
        "      \"step_explanation\": {\n"
        "        \"why\": \"Why this step happened in the algorithm execution.\",\n"
        "        \"what_changed\": \"What changed in state, variables, or data structures.\",\n"
        "        \"observation\": \"Key observation the student should notice at this step.\"\n"
        "      }\n"
        "    }\n"
        "  ],\n"
        "  \"complexity\": {\n"
        "    \"time\": \"Time Complexity in Big-O (e.g., O(N))\",\n"
        "    \"space\": \"Space Complexity in Big-O (e.g., O(N))\",\n"
        "    \"explanation\": \"Step-by-step mathematical/logical explanation of why this complexity is correct.\"\n"
        "  },\n"
        "  \"interview_explanation\": \"A concise 1-2 minute verbal explanation. Structure: Approach, Key Observation, Data Structures Used, Complexity.\",\n"
        "  \"follow_up_questions\": [\n"
        "    {\n"
        "      \"question\": \"An expected follow-up question from an interviewer.\",\n"
        "      \"answer\": \"A strategic, expert-level response.\"\n"
        "    }\n"
        "  ]\n"
        "}\n\n"
        "Rules:\n"
        "1. Return ONLY the raw JSON. No ```json``` blocks. No text before or after.\n"
        "2. Populate all fields fully. Be comprehensive and educational.\n"
        "3. Include 5-10 follow-up questions.\n"
        "4. For the dry run, show how pointers/maps/stacks/queues evolve at each step.\n"
        "5. Use parseable data structure formats in state_changes: Map={k:v}, Stack=[...], Queue=[...], Tree={...}, Graph={nodes:[],edges:[]}.\n"
        "6. Include executing_line (1-based line number in the source code) for each dry run step.\n"
        "7. Include step_explanation for every dry run step with why, what_changed, and observation.\n"
        "8. Detect the primary algorithm pattern and provide confidence (0-100) with explanation."
    )

    user_prompt = f"Analyze the following {language} code:\n\n```{language}\n{code}\n```"

    try:
        response = client.chat.completions.create(
            model=settings.OPENAI_MODEL_NAME,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.2,
        )

        raw_content = response.choices[0].message.content
        if not raw_content:
            raise ValueError("Empty response received from LLM")

        raw_content = raw_content.strip()

        if raw_content.startswith("```"):
            raw_content = re.sub(r"^```(?:json)?\s*", "", raw_content)
            raw_content = re.sub(r"\s*```$", "", raw_content).strip()

        start = raw_content.find("{")
        end = raw_content.rfind("}") + 1
        if start != -1 and end > start:
            raw_content = raw_content[start:end]

        parsed_json = json.loads(raw_content)

        if "algorithm_pattern" not in parsed_json:
            parsed_json["algorithm_pattern"] = {
                "name": "General Algorithm",
                "confidence": 50,
                "explanation": "Pattern could not be explicitly detected from the response.",
            }

        return AnalysisResponse.model_validate(parsed_json)

    except json.JSONDecodeError as e:
        raise RuntimeError(
            f"LLM returned invalid JSON. Please try again. Details: {str(e)}"
        )
    except Exception as e:
        raise RuntimeError(f"Failed to generate structured analysis: {str(e)}")
    finally:
        http_client.close()
