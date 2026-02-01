var calendar = {
    init: function () {
        $(document).on('click', '[data-nav="calendar"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="calendar"]');
            common.setTitle(localizer("Calendar"));
            calendar.layout();
        });
    },
    layout: function () {
        let html = `<div class="calendar">
                        <div class="dropdown">
                            <div style="float:right; margin-top:3px;">
                                <form class="clearfix" action="" method="get" id="myform" name="myform">
                                    <a href="javascript:;" title="" onclick="calendar.layout()">आज</a>
                                    <select class="year" name="year" onchange="calendar.update()">
                                                    <option value="2000">२०००</option>
                                                    <option value="2001">२००१</option>
                                                    <option value="2002">२००२</option>
                                                    <option value="2003">२००३</option>
                                                    <option value="2004">२००४</option>
                                                    <option value="2005">२००५</option>
                                                    <option value="2006">२००६</option>
                                                    <option value="2007">२००७</option>
                                                    <option value="2008">२००८</option>
                                                    <option value="2009">२००९</option>
                                                    <option value="2010">२०१०</option>
                                                    <option value="2011">२०११</option>
                                                    <option value="2012">२०१२</option>
                                                    <option value="2013">२०१३</option>
                                                    <option value="2014">२०१४</option>
                                                    <option value="2015">२०१५</option>
                                                    <option value="2016">२०१६</option>
                                                    <option value="2017">२०१७</option>
                                                    <option value="2018">२०१८</option>
                                                    <option value="2019">२०१९</option>
                                                    <option value="2020">२०२०</option>
                                                    <option value="2021">२०२१</option>
                                                    <option value="2022">२०२२</option>
                                                    <option value="2023">२०२३</option>
                                                    <option value="2024">२०२४</option>
                                                    <option value="2025">२०२५</option>
                                                    <option value="2026">२०२६</option>
                                                    <option value="2027">२०२७</option>
                                                    <option value="2028">२०२८</option>
                                                    <option value="2029">२०२९</option>
                                                    <option value="2030">२०३०</option>
                                                    <option value="2031">२०३१</option>
                                                    <option value="2032">२०३२</option>
                                                    <option value="2033">२०३३</option>
                                                    <option value="2034">२०३४</option>
                                                    <option value="2035">२०३५</option>
                                                    <option value="2036">२०३६</option>
                                                    <option value="2037">२०३७</option>
                                                    <option value="2038">२०३८</option>
                                                    <option value="2039">२०३९</option>
                                                    <option value="2040">२०४०</option>
                                                    <option value="2041">२०४१</option>
                                                    <option value="2042">२०४२</option>
                                                    <option value="2043">२०४३</option>
                                                    <option value="2044">२०४४</option>
                                                    <option value="2045">२०४५</option>
                                                    <option value="2046">२०४६</option>
                                                    <option value="2047">२०४७</option>
                                                    <option value="2048">२०४८</option>
                                                    <option value="2049">२०४९</option>
                                                    <option value="2050">२०५०</option>
                                                    <option value="2051">२०५१</option>
                                                    <option value="2052">२०५२</option>
                                                    <option value="2053">२०५३</option>
                                                    <option value="2054">२०५४</option>
                                                    <option value="2055">२०५५</option>
                                                    <option value="2056">२०५६</option>
                                                    <option value="2057">२०५७</option>
                                                    <option value="2058">२०५८</option>
                                                    <option value="2059">२०५९</option>
                                                    <option value="2060">२०६०</option>
                                                    <option value="2061">२०६१</option>
                                                    <option value="2062">२०६२</option>
                                                    <option value="2063">२०६३</option>
                                                    <option value="2064">२०६४</option>
                                                    <option value="2065">२०६५</option>
                                                    <option value="2066">२०६६</option>
                                                    <option value="2067">२०६७</option>
                                                    <option value="2068">२०६८</option>
                                                    <option value="2069">२०६९</option>
                                                    <option value="2070">२०७०</option>
                                                    <option value="2071">२०७१</option>
                                                    <option value="2072">२०७२</option>
                                                    <option value="2073">२०७३</option>
                                                    <option value="2074">२०७४</option>
                                                    <option value="2075">२०७५</option>
                                                    <option value="2076">२०७६</option>
                                                    <option value="2077">२०७७</option>
                                                    <option value="2078">२०७८</option>
                                                    <option value="2079">२०७९</option>
                                                    <option value="2080">२०८०</option>
                                                    <option value="2081">२०८१</option>
                                                    <option value="2082">२०८२</option>
                                                    <option value="2083">२०८३</option>
                                                    <option value="2084">२०८४</option>
                                                    <option value="2085">२०८५</option>
                                                    <option value="2086">२०८६</option>
                                                    <option value="2087">२०८७</option>
                                                    <option value="2088">२०८८</option>
                                                    <option value="2089">२०८९</option>
                                    </select>
                                    <select name="month" class="month" onchange="calendar.update()">
                                                        <option value="1">वैशाख</option>
                                                    <option value="2">जेठ</option>
                                                    <option value="3">असार</option>
                                                    <option value="4">साउन</option>
                                                    <option value="5">भदौ</option>
                                                    <option value="6">असोज</option>
                                                    <option value="7">कार्तिक</option>
                                                    <option value="8">मंसिर</option>
                                                    <option value="9">पुष</option>
                                                    <option value="10">माघ</option>
                                                    <option value="11">फागुन</option>
                                                    <option value="12">चैत</option>
                                    </select>
                                </form>
                            </div>
                            <div style="clear:both;"></div>
                        </div>
                        <ul class="heading clearfix">
                            <li id="year-month"></li><!--२०८२ कार्तिक-->
                            <li></li>
                            <li id="year-month-eng"></li><!--Oct/Nov 2025-->
                        </ul>
                        <ul class="days clearfix">
                            <li>आइतवार<br>
                            <span>Sunday</span></li>
                            <li>सोमवार<br>
                            <span>Monday</span></li>
                            <li>मङ्गलवार<br>
                            <span>Tuesday</span></li>
                            <li>बुधवार<br>
                            <span>Wednesday</span></li>
                            <li>बिहिवार<br>
                            <span>Thursday</span></li>
                            <li>शुक्रवार<br>
                            <span>Friday</span></li>
                            <li>शनिवार<br>
                            <span>Saturday</span></li>
                        </ul>
                        <ul class="dates clearfix"> 
                        </ul>
                    </div>`;

        common.setWorkspace(html);

        let currentMiti = dateMiti.mitiFor();
        let currentMitiArr = currentMiti.split('-');
        $('#myform .year').val(currentMitiArr[0]);
        $("#myform .month").val(+currentMitiArr[1]);

        html = '';
        for (var i = 1; i <= 42; i++) {
            let cl = i % 7 == 0 ? 'holiday ' : '';
            //if (i == 19) cl += 'active';
            html += `<li data-sno="${i}" class="${cl}">
                <span class="event"></span>
                <span class="nep"></span>
                <span class="tithi"></span>
                <span class="eng"></span>
            </li>`
        }
        document.querySelector('.dates').innerHTML = html;
        calendar.update();
    },
    setTitle: function () {
        let cy = $(`#myform .year`).val();
        let cm = $(`#myform .month`).val();

        let currentYear = $(`#myform .year option[value="${cy}"]`).text();
        let currentMonth = $(`#myform .month option[value="${cm}"]`).text();
        $("#year-month").html(`${currentYear} ${currentMonth}`);
    },
    update: function () {
        showLoader();
        calendar.setTitle();
        let cy = +$(`#myform .year`).val();
        let cm = +$(`#myform .month`).val();

        let mts = mities.filter(x => x.value && x.value.split('-')[0] == cy && +x.value.split('-')[1] == cm);
        let firstDay = mts[0];
        let lastDay = mts[mts.length - 1];
        let yFday = firstDay.key.split('/')[0];
        let mFday = +firstDay.key.split('/')[1];
        let yLday = lastDay.key.split('/')[0];
        let mLday = +lastDay.key.split('/')[1];

        let mnFday = dateMiti.getMonthNameEn(mFday);
        let mnLday = dateMiti.getMonthNameEn(mLday);

        $("#year-month-eng").html(`${mnFday.slice(0, 3)}/${mnLday.slice(0, 3)} ${yFday}${yFday != yLday ? '-' + yLday : ''}`);

        let fd = new Date(firstDay.key);
        let weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        let fdweek = fd.toLocaleString('default', { weekday: 'short' });
        let startIndex = weekdays.indexOf(fdweek) + 1;

        fetch(rootPath + `hrm/report/getemployeeattendancereportforcalendar?datefrom=${firstDay.key.split('/').join('-')}&dateto=${lastDay.key.split('/').join('-')}`)
            .then(resp => resp.json())
            .then(resp => common.parseResponse(resp, function (attndata) {
                let attns = attndata[0].employeeAttendanceReport[0].AttendanceSummary;
                console.log(attns);

                let currentDate = new Date();
                let j = 0;
                for (var i = 1; i <= 42; i++) {
                    let $li = $(`li[data-sno="${i}"]`);
                    $(".nep", $li).html('');
                    $(".eng", $li).html('');
                    $(".event", $li).html('');
                    $(".tithi", $li).html('');
                    if (i % 7 > 0) {
                        $li.removeClass("holiday");
                    }
                    $li.removeClass("present");
                    $li.removeClass("absent");
                    $li.removeClass("active");

                    if (i >= startIndex) {
                        if (mts[j]) {
                            let cd = new Date(mts[j].key);

                            let attn = attns.find(x => x.Date.slice(0, 10) == mts[j].key.split('/').join('-'));
                            if (attn) {
                                let attndate = new Date(attn.Date);
                                let sts = attn.Status.split('_');
                                if ((attndate <= currentDate || (sts[0] != "12")) && sts[1] != "सरूवा नभएको") {
                                    $(".event", $li).html(sts[1]);

                                    if (sts[1].indexOf("उपस्थित") != -1)
                                        $(".tithi", $li).html("<i class='fa fa-check' style='color: green; font-weight: bold' />");

                                    if (sts[1].indexOf("अनुपस्थित") != -1)
                                        $(".tithi", $li).html("<i class='fa fa-times' style='color: red; font-weight: bold' />");

                                    if (sts[0] == "12") {
                                        $li.addClass("absent");
                                    }
                                }

                                if (sts[0] == "10") {
                                    $li.addClass("holiday");
                                }

                                if (sts[0] == "7") {
                                    $li.addClass("present");
                                }
                            }

                            $(".nep", $li).html(calendar.dayUnicode(mts[j].value.split('-')[2]));
                            $(".eng", $li).html(cd.getDate());
                            if (cd.isToday())
                                $li.addClass("active");
                        }
                        j++;
                    }
                }

                //let cl = i % 7 == 0 ? 'holiday ' : '';
                ////if (i == 19) cl += 'active';
                //html += `<li data-sno="${i}" class="${cl}">
                //    <span class="event"></span>
                //    <span class="nep"></span>
                //    <span class="tithi"></span>
                //    <span class="eng"></span>
                //</li>`
            }));

        hideLoader();
    },
    dayUnicode: function (str) {
        let din = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
        let strarr = str.split("");
        if (strarr[0] == '0') strarr.shift();
        return strarr.map(x => din[+x]).join("");
    }
};

$(document).ready(function () {
    calendar.init();
});