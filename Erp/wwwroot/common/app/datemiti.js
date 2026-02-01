var mities = [];
var dateMiti = {
    dataKey: 'date_vals',
    init: function () {
        if (!localStorage.getItem(dateMiti.dataKey)) {
            $.ajax({
                url: rootPath + 'home/datemiti',
                success: function (result) {
                    localStorage.setItem(dateMiti.dataKey, JSON.stringify(result));
                    mities = JSON.parse(localStorage.getItem(dateMiti.dataKey));
                }
            });
        } else {
            mities = JSON.parse(localStorage.getItem(dateMiti.dataKey));
        }
    },

    mitiFor: function (key) {
        if (!key)
            key = 'today';
        let _date = Date.parse(key).toString('yyyy/MM/dd');
        let _miti = $.grep(mities, function (idx) {
            return idx.key === _date;
        });

        if (_miti.length > 0)
            return _miti[0].value;
        return '';
    },

    getYear: function (key) {
        if (!key)
            key = 'today';
        let _date = Date.parse(key).toString('yyyy/MM/dd');
        let _miti = $.grep(mities, function (idx) {
            return idx.key === _date;
        });

        if (_miti.length > 0) {
            let val = _miti[0].value;
            if (val) {
                return parseNumber(val.substring(0, 4));
            }
        }
        return '';
    },

    getMonth: function (key) {
        if (!key)
            key = 'today';
        let _date = Date.parse(key).toString('yyyy/MM/dd');
        let _miti = $.grep(mities, function (idx) {
            return idx.key === _date;
        });

        if (_miti.length > 0) {
            let val = _miti[0].value;
            if (val) {
                return parseNumber(val.substring(5, 7));
            }
        }
        return '';
    },

    getMonthName: function (key) {
        var month = this.getMonth(key);
        var monthName = "";
        switch (month) {
            case 1:
                monthName = localizer('Baishakh');
                break;
            case 2:
                monthName = localizer('Jestha');
                //monthName = localizer('Jeth');
                break;
            case 3:
                monthName = localizer('Aashadh');
                //monthName = localizer('Asar');
                break;
            case 4:
                monthName = localizer('Shrawan');
                //monthName = localizer('Sawan');
                break;
            case 5:
                monthName = localizer('Bhadra');
                //monthName = localizer('Bhadau');
                break;
            case 6:
                monthName = localizer('Aashwin');
                //monthName = localizer('Ashoj');
                break;
            case 7:
                monthName = localizer('Kartik');
                break;
            case 8:
                monthName = localizer('Mangsir');
                break;
            case 9:
                monthName = localizer('Paush');
                //monthName = localizer('Poush');
                break;
            case 10:
                monthName = localizer('Magh');
                break;
            case 11:
                monthName = localizer('Falgun');
                break;
            case 12:
                monthName = localizer('Chaitra');
                //monthName = localizer('Chait');
                break;
        }
        return monthName;
    },

    getMonthNameKey: function (key) {
        var month = parseInt(key);
        var monthName = "";
        switch (month) {
            case 1 || 01:
                monthName = localizer('Baishakh');
                break;
            case 2 || 02:
                monthName = localizer('Jestha');
                //monthName = localizer('Jeth');
                break;
            case 3 || 03:
                monthName = localizer('Aashadh');
                //monthName = localizer('Asar');
                break;
            case 4 || 04:
                monthName = localizer('Shrawan');
                //monthName = localizer('Sawan');
                break;
            case 5 || 05:
                monthName = localizer('Bhadra');
                //monthName = localizer('Bhadau');
                break;
            case 6 || 06:
                monthName = localizer('Aashwin');
                //monthName = localizer('Ashoj');
                break;
            case 7 || 07:
                monthName = localizer('Kartik');
                break;
            case 8 || 08:
                monthName = localizer('Mangsir');
                break;
            case 9 || 09:
                monthName = localizer('Paush');
                //monthName = localizer('Poush');
                break;
            case 10:
                monthName = localizer('Magh');
                break;
            case 11:
                monthName = localizer('Falgun');
                break;
            case 12:
                monthName = localizer('Chaitra');
                //monthName = localizer('Chait');
                break;
        }
        return monthName;
    },

    getMonthNameEn: function (key) {
        const monthNames = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];

        return monthNames[key - 1];
    },

    getMiti: function (val, time) {
        if (!val)
            return '';

        let date = new Date(val);
        if (date == 'Invalid Date') {
            var dteStr = val.replace('/Date(', '');
            dteStr = dteStr.replace(')/', '');
            date = new Date(parseInt(dteStr));
        }
        if (date === 'Invalid Date' || !date) {
            return '';
        }
        if (mities.length === 0) {
            return null;
        }
        let _date = date.toString('yyyy/MM/dd');
        let _time = date.toString('hh:mm tt');
        let _miti = $.grep(mities, function (idx) {
            return idx.key === _date;
        });
        if (_miti.length > 0) {
            return _miti[0].value + ' ' + (time ? _time : '');
        }
        return '';
    },

    getMitiDay: function (val) {
        if (!val)
            val = new Date();

        let miti = this.getMiti(val); 
        var parts = miti.split('-');

        return parseInt(parts[2]);
    },

    getDate: function (val, format) {
        if (!val)
            return '';

        let date = new Date(val);
        if (date == 'Invalid Date') {
            var dteStr = val.replace('/Date(', '');
            dteStr = dteStr.replace(')/', '');
            date = new Date(parseInt(dteStr));
        }
        if (date === 'Invalid Date' || !date) {
            return '';
        }

        return format ? date.toString(format) : date.toString('yyyy-MM-dd');
    },

    getWeekDayName: function (val) {
        if (!val) {
            let today = new Date();
            val = today.getDay();
        }

        var weekDayName = "";
        switch (val) {
            case 0:
                weekDayName = localizer('Sunday');
                break;
            case 1:
                weekDayName = localizer('Monday');
                break;
            case 2:
                weekDayName = localizer('Tuesday');
                break;
            case 3:
                weekDayName = localizer('Wednesday');
                break;
            case 4:
                weekDayName = localizer('Thursday');
                break;
            case 5:
                weekDayName = localizer('Friday');
                break;
            case 6:
                weekDayName = localizer('Saturday');
                break;
        }
        return weekDayName;
    },

    validateMonthYear: function (ctx) {
        if (!$(ctx).val())
            return true;
        let val = $(ctx).val();
        let date = Date.parse(val);
        if (!date)
            return false;
        let formatted = date.toString('MM-yyyy');
        if (formatted !== val)
            return false;
        return true;
    },

    validateYearMonthDay: function (ctx) {
        if (!$(ctx).val())
            return true;
        let val = $(ctx).val();

        let date = Date.parse(val);
        if (!date)
            return false;
        let formatted = date.toString('yyyy-MM-dd');
        if (formatted !== val)
            return false;
        return true;
    },

    getTimeString: function (timespan) {
        if (!timespan)
            return '';
        return common.pad(timespan.Hours, 2) + ':' + common.pad(timespan.Minutes,2) + ':00';
    },

    getTime: function (val) {
        if (!val)
            return '';
        let date = Date.parse(val);
        if (date == 'Invalid Date') {
            var dteStr = val.replace('/Date(', '');
            dteStr = dteStr.replace(')/', '');
            date = new Date(parseInt(dteStr));
        }
        if (date === 'Invalid Date' || !date) {
            return '';
        }

        return date.toString('hh:mm tt');
    },
    
    getDateMonth: function (val, time) {
        if (!val)
            return '';

        let date = new Date(val);
        if (date === 'Invalid Date' && !date) {
            var dteStr = val.replace('/Date(', '');
            dteStr = dteStr.replace(')/', '');
            date = new Date(parseInt(dteStr));
        }
        if (date === 'Invalid Date' || !date) {
            return '';
        }
        let retVal = date.toString('dd MMM') + (time ? ' ' + date.toString('hh:mm tt') : '');
        return retVal;
    },

    ifPastDate: function (val) {
        if (!val)
            return false;

        let date = new Date(val);
        if (date === 'Invalid Date' && !date) {
            var dteStr = val.replace('/Date(', '');
            dteStr = dteStr.replace(')/', '');
            date = new Date(parseInt(dteStr));
        }
        if (date === 'Invalid Date' || !date) {
            return false;
        }

        var now = new Date();
        return date < now;
    },

    getMitiMonthTime: function (val) {
        let dt = val;
        if (val == null || val == '')
            return '';

        let date = new Date(dt);
        if (dt == 'Invalid Date' || date == 'Invalid Date' && dt != null) {
            var dteStr = dt.replace('/Date(', '');
            dteStr = dteStr.replace(')/', '');
            date = new Date(parseInt(dteStr));
        }
        if (dt == 'Invalid Date' || date == 'Invalid Date') {
            return '';
        }

        if (localStorage.getItem(dateMiti.dataKey) === null) {
            return null;
        }

        let _date = date.toString('yyyy/MM/dd');

        let _time = date.toString('hh:mm tt');

        let _miti = $.grep(JSON.parse(localStorage.getItem(dateMiti.dataKey)), function (idx, value) {
            return idx.key === _date;
        });

        if (_miti.length > 0) {
            var _fdate = new Date(_miti[0].value);
            return _fdate.toString('MM-dd') + ' ' + _time;
        }
        return null;
    },

    getDateFromMiti(val, format) {
        var regEx = /^\d{4}-\d{2}-\d{2}$/;
        if (!val.match(regEx)) {
            return ''; 
        }
        var m = moment(val);
        return BS2AD(m._isValid ? m.format("YYYY-MM-DD") : m._i);
    },

    calculateDateLimits: function (selectedDate, isDateFrom, maxRangeDays = 32) {
        // 1. Convert the input to a Date object
        // Ensure the date is treated as the start of the day (00:00:00)
        const primaryDate = new Date(selectedDate);
        primaryDate.setHours(0, 0, 0, 0);

        // 2. Calculate the difference in milliseconds for the range
        // 32 days * 24 hours/day * 60 minutes/hour * 60 seconds/minute * 1000 milliseconds/second
        const rangeMs = maxRangeDays * 24 * 60 * 60 * 1000;

        let minDate, maxDate;

        if (isDateFrom) {
            // --- If 'Date From' is selected, calculate limits for 'Date To' ---
            // 'Date To' must be ON or AFTER 'Date From'
            minDate = primaryDate;

            // 'Date To' must be within maxRangeDays AFTER 'Date From'
            maxDate = new Date(primaryDate.getTime() + rangeMs);
        } else {
            // --- If 'Date To' is selected, calculate limits for 'Date From' ---
            // 'Date From' must be ON or BEFORE 'Date To'
            maxDate = primaryDate;

            // 'Date From' must be within maxRangeDays BEFORE 'Date To'
            minDate = new Date(primaryDate.getTime() - rangeMs);
        }

        // Set hours for clarity/consistency, although datepicker libraries usually handle this
        minDate.setHours(0, 0, 0, 0);
        maxDate.setHours(0, 0, 0, 0);

        return { minDate: minDate, maxDate: maxDate };
    },

    // Helper function to format the Date object into a YYYY-MM-DD string
    // which most datepickers expect for min/max attributes
    formatDateForInput: function (date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    onDateChange: function (ctl) {
        let dfrom = $("#FromMiti").val();
        let dto = $("#ToMiti").val();

        if (ctl == "datefrom") {
            if (dfrom != "") {
                let datefrom = dateMiti.getDateFromMiti(dfrom);
                let mm_dates = dateMiti.calculateDateLimits(datefrom, true, 31);
                let max_date = dateMiti.getMiti(mm_dates.maxDate);
                $("#ToMiti").attr("data-disable-after", max_date);
                $("#ToMiti").attr("data-disable-before", dfrom);
            }
        }
        else if (ctl == "dateto") {
            if (dto != "") {
                let dateto = dateMiti.getDateFromMiti(dto);
                let mm_dates = dateMiti.calculateDateLimits(dateto, false, 31);
                let min_date = dateMiti.getMiti(mm_dates.minDate);
                $("#FromMiti").attr("data-disable-before", min_date);
                $("#FromMiti").attr("data-disable-after", dto);
            }
        }

        common.initNpDateMask();
    },
    dateDiff: function (fromMiti, toMiti) {

        if (!fromMiti || !toMiti)
            return 0;

        // Convert Nepali (BS) to English (AD)
        var fromAD = this.getDateFromMiti(fromMiti); // yyyy-MM-dd
        var toAD = this.getDateFromMiti(toMiti);     // yyyy-MM-dd

        if (!fromAD || !toAD)
            return 0;

        // Create JS Date objects
        var d1 = new Date(fromAD);
        var d2 = new Date(toAD);

        // Normalize time (important)
        d1.setHours(0, 0, 0, 0);
        d2.setHours(0, 0, 0, 0);

        // Difference in milliseconds
        var diffMs = d2 - d1;

        // Convert to days
        var diffDays = diffMs / (1000 * 60 * 60 * 24);

        return diffDays;
    }
};

$(document).ready(function () {
    dateMiti.init();
});