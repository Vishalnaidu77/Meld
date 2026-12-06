import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 8000;

connectDB().
    then(() => {
        console.log("Database connected successfully");
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Error connecting to the database:", error);
        process.exit(1); // Exit the process with failure
    });


