import axios from "axios";
import { tool } from "langchain"
import * as z from "zod"

export const listFiles = tool(
    async ({ }, config ) => {

        const writer = config.writer;

        writer("listFiles tool invoked\n");
        const response = await axios.get(`http://sandbox-service-${config.context.sandboxId}:8000/list-files`)

        writer("listFiles tool response: " + JSON.stringify(response.data.files.join(", ")) + "\n");
        return response.data.files
    },
    {
        name: "list-files",
        description: "List all files in the project directory. This is useful for understanding the project structure and identifying available files.",
        schema: z.object({})
    }
)

export const readFiles = tool(
    async ({ files }, config) => {
        const writer = config.writer;

        writer("readFiles tool invoked\n");
        const response = await axios.get(`http://sandbox-service-${config.context.sandboxId}:8000/read-file?files=${files.join(",")}`)

        writer("readFiles tool response: " + JSON.stringify(response.data.join(", ")) + "\n");
        return JSON.stringify(response.data.files)
    },
    {
        name: "read-files",
        description: "Read the content of specified files in the project directory. This is useful for retrieving the content of files for analysis or processing.",
        schema: z.object({
            files: z.array(z.string()).describe("The list of the files absolute path to read. These should be files that were listed by the list-files tool or created later.")
        })
    }
)

export const updateFiles = tool(
    async({ updates }, config) => {
        const writer = config.writer;

        writer("updateFiles tool invoked\n");
        const response = await axios.patch(`http://sandbox-service-${config.context.sandboxId}:8000/update-file`, { updates })

        writer("updateFiles tool response: " + JSON.stringify(response.data.files.join(", ")) + "\n");
        return JSON.stringify(response.data.files)
    },
    {
        name: "update-files",
        description: "Update the content of specified files in the project directory. This is useful for modifying the content of files based on analysis or processing. This tool is also use for creating new files in the project directory.",
        schema: z.object({
            updates: z.array(z.object({
                file: z.string().describe("The absolute path of the file to update. This should be a file that was listed by the list-files tool or created later."),
                content: z.string().describe("The new content to write to the file.")
            })).describe("The list of updates to apply to the files.")
        })
    }
)