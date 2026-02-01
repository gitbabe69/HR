var shiftTime = {
    init: function () {
        $(document).on('click', '[data-nav="shift-time"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="shift-time"]');
            common.setTitle(localizer("Shift Time Setup"));
            shiftTime.layout();
            shiftTime.onChangeShift();
            
        });
    },
    layout: function () {
        let html = ``;
        {
            html =
                `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                             <form class="form-shifttime">
                                <div class="col-md-3">
                                    <div class="form-group">
                                        <Select class="form-control form-control-sm chosen-select" id="ShiftId" data-label="${localizer('Shift')}" data-val="true" data-req="true"></Select>
                                    </div>
                                </div>
                                <div class="col-md-12">
                                    <div class="formappend"></div>
                                </div>
                                <div class="form-group form-footer  float-right">
                                    <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer('Save')}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>`;
        }

        common.setWorkspace(html);
        $(".chosen-select").chosen({ width: "100%" });
        $("#ShiftId").on("change", function () {
            shiftTime.onChangeShift();
        });
        $(document).on("change",".checkboxmark", function () {
            let checked = $(this).is(":checked");
            let row = $(this).closest('.form-row');
            if (checked) {
                $('.ShiftStartTime,.ShiftEndTime,.ShiftLateInAfter,.ShiftEarlyOutBefore', row)
                    .val('')
                    .removeClass("input-validation-error")
                    .removeAttr("data-req")
                    .removeAttr("data-val")
                    .removeAttr("data-val-required");
            }
            else {
                $('.ShiftStartTime,.ShiftEndTime,.ShiftLateInAfter,.ShiftEarlyOutBefore', row)
                    .attr("data-req", true);
            }
            common.validateForm('.form-shifttime');
        });
        shiftTime.create();
    },

    onChangeShift: function () {
        $.ajax({
            url: rootPath + 'hrm/setup/getshifttime',
            data: { ShiftId: $("#ShiftId").val() },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    let shiftData = response;
                    $('.formappend').empty();
                    let data = [];
                    var days = [localizer('Sunday'), localizer('Monday'), localizer('Tuesday'), localizer('Wednesday'), localizer('Thursday'), localizer('Friday'), localizer('Saturday')];
                    for (var i = 0; i < 7; i++) {
                        data[i] = shiftData.find(x => x.WeekDay === i + 1);
                        let html =
                            `<div class="row form-row">
                                    <input type="hidden" id="Id" name="model[${i}].Id" value="${data[i] ? data[i].Id : ''}"/>
                                    <input type="hidden" id="WeekDay" name="model[${i}].WeekDay" value='${i + 1}' />
                                    <div class="col-md-2">
                                        <div class="form-group" style="margin:20px 60px" >
                                            <label class="checkbox checkbox-success checkisweekdayoff" tabindex="0" data-toggle="tooltip" dataplacement = "top" title = "Is Week Day Off ?">
                                                <input type="checkbox" class="checkboxmark" name="model[${i}].IsWeekOff" value="true" ${data[i] && data[i].IsWeekOff ? 'checked' : ''} />
                                                <span>${data[i] ? data[i].DaysName : days[i]}</span><span class="checkmark"></span>
                                            </label>
                                        </div>
                                    </div>
                                    <div class="col-md-10">
                                        <div class="row">
                                            <div class="col-md-3">
                                                <div class="form-group">
                                                   <input type="time" class="form-control ShiftStartTime" data-label="${localizer('Start Shift Time')}" name="model[${i}].ShiftStartTime" value="${data[i] ? data[i].ShiftStartTime : ''}" data-req="true"/>                                                   
                                                </div>
                                            </div>
                                            <div class="col-md-3">
                                                <div class="form-group">
                                                    <input type="time" class="form-control ShiftEndTime" data-label="${localizer('End Shift Time')}" name="model[${i}].ShiftEndTime" value="${data[i] ? data[i].ShiftEndTime : ''}" data-req="true"/>
                                                </div>
                                            </div>
                                            <div class="col-md-3">
                                                <div class="form-group">
                                                    <input type="time" class="form-control ShiftLateInAfter" data-label="${localizer('Late In After Shift')}" name="model[${i}].ShiftLateInAfter" value="${data[i] ? data[i].ShiftLateInAfter : ''}" data-req="true"/>
                                                </div>
                                            </div>
                                            <div class="col-md-3">
                                                <div class="form-group">
                                                    <input type="time" class="form-control ShiftEarlyOutBefore" data-label="${localizer('Early Out Before Shift')}" name="model[${i}].ShiftEarlyOutBefore" value="${data[i] ? data[i].ShiftEarlyOutBefore : ''}" data-req="true"/>                                  
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>`;
                        $('.formappend').append(html);
                    }
                    common.validateForm('.form-shifttime');
                    $('.checkboxmark').change();
                });
            },
        });
        

    },

    create: function () {
        var frm = common.find(".form-shifttime");
        shift.get(function (response) {
            $("#ShiftId").loadList({
                source: response,
                //selectedValue: response.length == 1 ? response[0].Id : '',
            });
        });

        $('.checkisweekdayoff').tooltip({ placement: 'top', animation: true });


        $('.form-shifttime').submitForm({
            url: rootPath + 'hrm/setup/postshifttime',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    common.populateData(frm, response);
                });
            }
        });
    }
};

$(document).ready(function () {
    shiftTime.init();
});
