
function calculateWorkTime(minToConvert, IsShort = false, IsShortest = false) {
    if (minToConvert == undefined || minToConvert == 0)
        return'';
    //config
    let hour = 60;

    let _minutes = parseInt((minToConvert) % hour);
    let _hour = parseInt((minToConvert) / hour);
    if (IsShort == false && IsShortest == false) {
        return _hour == 0 ? (`${_minutes} मिनेट`) : (`${_hour} घन्टा ${_minutes} मिनेट`);
    }
    if (IsShort == true) {
        return _hour == 0 ? (`${_minutes} मि`) : (`${_hour} घ ${_minutes} मि`);
    }
    if (IsShortest == true) {
        return _hour == 0 ? (`00:${_minutes}`) : (`${_hour}:${_minutes}`);
    }
}

calculateWorkTime();

//timeToconvert is in secon
//function calculateTime(timeToConvert) {
//    if (timeToConvert == undefined || timeToConvert == 0)
//        return;
//    //config
//    let day = 24;
//    let minutes = 60;
//    let hour = 60;
//    let week = 7;
//    let seconds = 60;


//     let _seconds = timeToConvert % minutes;
//    let _minutes = parseInt((timeToConvert / minutes) % hour);
//    let _hour = parseInt((timeToConvert / minutes) / hour);
//    let _hour = parseInt(((timeToConvert / minutes) / hour % day);
//    let _day = parseInt((((timeToConvert / minutes) / hour) / day) % week);
//    let _week = parseInt((((timeToConvert / minutes) / hour) / day) / week);


//    return (`${_week}W ${_day}D ${_hour}H ${_minutes}M ${_seconds}S`);

//}

//function calculateSeconds(stringToConvert = "1W 0D 0H 17M 46S") {

//    //config
//    let day = 24;
//    let minutes = 60;
//    let hour = 60;
//    let week = 7;
//    let seconds = 60;

//    var arr = stringToConvert.split(' ');
//    let _seconds = 0;
//    let _minutes = 0;
//    let _hour = 0;
//    let _day = 0;
//    let _week = 0;

//    arr.forEach(x => {
//        if (x.endsWith("S"))
//            _seconds = parseInt(x.substring(0, x.length - 1));
//        else if (x.endsWith("M"))
//            _minutes = parseInt(x.substring(0, x.length - 1));
//        else if (x.endsWith("H"))
//            _hour = parseInt(x.substring(0, x.length - 1));
//        else if (x.endsWith("D"))
//            _day = parseInt(x.substring(0, x.length - 1));
//        else if (x.endsWith("W"))
//            _week = parseInt(x.substring(0, x.length - 1));
//    });


//    let sec = parseInt(_week * week * day * hour * minutes)
//        + parseInt(_day * hour * minutes)
//        + parseInt(_hour * minutes)
//        + parseInt(_minutes * minutes)
//        + _seconds;
//    return (sec)

//}

//calculateTime();
//calculateSeconds();

