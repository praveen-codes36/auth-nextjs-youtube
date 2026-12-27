import mongoose from "mongoose";
export async function connect() {
    try {
        await mongoose.connect(process.env.MONGO_URI!);
        const connection = mongoose.connection;

        connection.on('connected', () => {
            console.log('MongoDb connected successfully');
        })

        connection.on('error', (err) => {
            console.log('MongoDb connection error. please make sure MongoDb is running. ' + err);
            process.exit(1);

        })
    } catch (error) {
        console.log('Something goes wrong!');
        console.log(error)
    }

}