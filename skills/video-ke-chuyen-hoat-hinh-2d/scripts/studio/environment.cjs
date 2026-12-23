'use strict'
// Logical layers may be intentionally empty on a motivated insert.
function check(scene){
 const required=['location_id','time_of_day','light_direction','floor','camera_bounds','palette','layers','props','occlusion','motion','story','contact','focus']
 for(const k of required)if(scene[k]==null||scene[k]==='')throw Error('missing '+k)
 if(!Number.isFinite(scene.floor)||!Array.isArray(scene.camera_bounds)||scene.camera_bounds.length!==4||!scene.camera_bounds.every(Number.isFinite))throw Error('geometry')
 if(scene.palette.length<3||!scene.palette.every(x=>/^#[0-9a-f]{6}$/i.test(x)))throw Error('palette')
 for(const key of ['foreground','midground','background']){
 const assets=scene.layers[key]
 if(!Array.isArray(assets)||(!assets.length&&!scene.minimalReason?.trim()))throw Error('incomplete layer '+key)
 }
 for(const key of ['props','occlusion','motion','story','contact'])if(!Array.isArray(scene[key])||(!scene[key].length&&!scene.minimalReason?.trim()))throw Error('missing '+key)
 return scene
}
module.exports={check}
