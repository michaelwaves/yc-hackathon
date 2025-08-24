from browser_use import ChatOpenAI
from browser_use import Agent
from dotenv import load_dotenv
load_dotenv()

import asyncio

llm = ChatOpenAI(model="gpt-4o-mini")
async def main():
    agent=Agent(
        task = "Research Anthropic's model welfare research and summarize it",
        llm=llm
    )

    result = await agent.run()
    print(result)


asyncio.run(main())