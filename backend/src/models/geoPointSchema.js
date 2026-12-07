import mongoose, { Types } from "mongoose";

const geoPointSchema = new mongoose.Schema(
    {
        Types : {type : string , enum :["piont"], required : true, default : "point"},
        cordinates :{
            type : [number],
            require : true,
            validate :{
                validator : function (c){
                    return(
                        c.length === 2 &&
                        c[0] >= -180 && c[0] <= 180&&
                        c[1] >= -90 && c[1] <= 90
                    );
                },
                messge : "cordinates doit etre [logitude, latitude] valides",

            },
        },
    },
    {_id : false}
);

export default geoPointSchema;