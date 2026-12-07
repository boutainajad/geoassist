import { Error } from "mongoose";

export default function errorHandler(status, message){
    const err = new Error(message);
    err.status = status;
    return err;
}
