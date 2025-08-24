import { createServer } from "http";
import { parse } from "url";
import next from "next";


const dev = process.env.NODE_ENV !== "production"
const app = next({ dev });
const handle = app.getRequestHandler()

app.prepare().then(() => {
    const server = createServer((req, res) => {
        const parsedUrl = parse(req.url || "", true)
        if (parsedUrl.pathname === "/api/sse") {
            res.writeHead(200, {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "access-control-allow-origin": "*"
            });
            const intervalId = setInterval(() => {
                res.write(`data: ${JSON.stringify({
                    message: "Hello from sse"
                })}\n\n`)
            }, 1000)
            res.on("close", () => {
                clearInterval(intervalId);
            })
        } else {
            handle(req, res, parsedUrl);
        }
    })

    server.listen(3000, (err?: Error) => {
        if (err) throw err;
        console.log("Ready on http://localhost:3000")
    })

    process.on("SIGTERM", () => {
        process.exit(0)
    })
})