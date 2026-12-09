import app from "./src/app.js";
import connectToDb from "./src/config/db.js";

const PORT = process.env.PORT || 8000;

connectToDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  }).catch((err) => {
    console.log(err.message);
    process.exit(1);
  });
