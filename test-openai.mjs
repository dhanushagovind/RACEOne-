import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.NVIDIA_API_KEY,
  baseURL: 'https://integrate.api.nvidia.com/v1',
});

async function main() {
  try {
    console.log("Starting test for minimaxai/minimax-m2.7...");
    const completion = await openai.chat.completions.create({
      model: "minimaxai/minimax-m2.7",
      messages: [{"role":"user","content":"Hello!"}],
      temperature: 1,
      top_p: 1,
      max_tokens: 100,
      stream: true
    });
    
    for await (const chunk of completion) {
      const reasoning = chunk.choices[0]?.delta?.reasoning_content;
      if (reasoning) process.stdout.write("[THINKING]: " + reasoning);
      process.stdout.write(chunk.choices[0]?.delta?.content || '');
    }
    console.log("\nDone.");
  } catch (error) {
    console.error("Error occurred:");
    console.error(error.message);
  }
}

main();
