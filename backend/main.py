import asyncio
from dedalus_labs import AsyncDedalus, DedalusRunner
from dotenv import load_dotenv
from dedalus_labs.utils.streaming import stream_async

load_dotenv()
with open("notion_page_docs.md" ,"r") as f:
    notion_prompt = f.read()

with open("anthropic.md","r") as f:
    anthropic_prompt = f.read()

async def main():
    client = AsyncDedalus()
    runner = DedalusRunner(client)


    prompt1 = f"""Make a new notion page about the latest uncensored open source models on huggingface and some ai safety experiments we could run on them. (https://www.notion.so/AI-Safety-Research-Notes-25920751d5eb80689922d07c989cdce0) Here are some notion docs on how to use their pages api: {notion_prompt}."""



    prompt2 = f"{anthropic_prompt} make a notion page about this research project https://www.notion.so/AI-Safety-Research-Notes-25920751d5eb80689922d07c989cdce0?pvs=12. Here are some notion docs on how to use their pages api: {notion_prompt}. After you're done, send a beautifully formatted html email to michael@alignarena.com summarizing the proposed experiments"

    response = runner.run(
        input=prompt1,
        model="openai/gpt-4o-mini",
        mcp_servers = ["michaelwaves/hf-mcp", "michaelwaves/notion-mcp"],
        stream=True
    )
    await stream_async(response)


if __name__ == "__main__":
    asyncio.run(main())
