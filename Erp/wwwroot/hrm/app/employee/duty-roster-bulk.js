var dutyRosterBulk = {
    popup: null,
    OfficeId: null,
    startDate: null,
    endDate: null,
    init: function () {
        $(document).on('click', '[data-nav="duty-roster-bulk"]', function (e) {
            e.preventDefault();
            dutyRosterBulk.create();
        });
    },
    create: function () {
        let _content = $.confirm({
            closeIcon: true,
            type: 'blue',
            columnClass: 'col-md-8',
            title: localizer("Bulk Duty Roster Assignment"),
            content: function () {
                let html = ``;
                {
                    html += ` <form class="form-dutyRosterBulk" id="form-dutyRosterBulk">
                                <div class="form-group">
                                     <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeIdPopup" name="OfficeId"></select>
                                </div>
                                <div class="row">
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <input type="text" class="fc form-control-sm mask-np-date" data-req="true" id="FromMiti" data-label="${localizer("From Miti")}" />
                                        </div>
                                     </div>

                                     <div class="col-md-3">
                                         <div class="form-group">
                                            <input type="text" class="fc form-control-sm mask-np-date" data-req="true" id="ToMiti" data-label="${localizer("To Miti")}" />
                                        </div>                                        
                                    </div>
                                </div>
                               <div class="form-group">
                                    <label>${localizer("Shift")} *</label>
                                    <select class="form-control chosen-select" id="ShiftIdPop"></select>
                                </div>
                                
                                <div class="form-group">
                                     <select multiple class="form-control form-control-sm chosen-select"
                                     data-label="${localizer("Employees")}" data-placeholder="${localizer("-- Select --")}" id="EmployeeIds" name="EmployeeIds"> </select>
                                </div>

                                <div class="text-right mt-3">
                                    <button type="submit" class="btn btn-primary">
                                        ${localizer("Save")}
                                    </button>
                                </div>
                            </form>`;
                }
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: 'Close',
                    isHidden: true
                }
            },
            onContentReady: function () {
                dutyRosterBulk.popup = _content.$content;
                let frm = _content.$content.find('#form-dutyRosterBulk');
                common.validateForm(frm);

                $(".chosen-select").chosen({ width: "100%", search_contains: true });

                $('#FromMiti').val(dateMiti.mitiFor());
                //$('#ToMiti').val(dateMiti.mitiFor());


                office.getDROffice(function (response) {

                    $("#OfficeIdPopup").loadList({ source: response });                 
                    $('#OfficeIdPopup').trigger('chosen:updated');
                    if (response.length === 1) {
                        $("#OfficeIdPopup").val(response[0].Id)
                        $('#OfficeIdPopup').trigger('chosen:updated');
                        $('#OfficeIdPopup').trigger('change');
                    }
                    
                });
                $('#OfficeIdPopup, #FromMiti, #ToMiti').on('change blur', function () {
                    dutyRosterBulk.tryLoadData();
                });
                $('#form-dutyRosterBulk').on('submit', function (e) {
                    e.preventDefault();
                    dutyRosterBulk.saveRoster();
                });
               

            }
        });
    },
    tryLoadData: function () {
        let OfficeId = $('#OfficeIdPopup').val();
        let FromMiti = $('#FromMiti').val();
        let ToMiti = $('#ToMiti').val();
        if (!OfficeId || !FromMiti || !ToMiti) return;
        dutyRosterBulk.OfficeId = OfficeId;
        dutyRosterBulk.startDate = FromMiti;
        dutyRosterBulk.endDate = ToMiti;
        $.get(
            rootPath + 'hrm/setup/getemployeedutyrostershifts',
            {
                OfficeId: OfficeId,
                FromDate: FromMiti,
                ToDate: ToMiti
            },
            function (res) {
                common.parseResponse(res, function (response) {
                    let data = response[0];
                    let employees = (data.Employees || []).map(e => ({
                        Id: e.EmployeeId,
                        Name: `${e.Name} [${e.EmployeeNo || ''}]`
                    }));
                    $('#EmployeeIds').loadList({
                        source: employees,
                    });
                    $('#EmployeeIds').trigger('chosen:updated');

                    let shifts = data.Shifts || [];
                    shifts.push({ Id: -1, Name: "Day Off" });
                    shifts.push({ Id: -2, Name: "Night Off" });

                    $('#ShiftIdPop').loadList({
                        source: shifts,
                        optionalLabel: localizer('-- Select Shift --')
                    });                        
                    $('#ShiftIdPop').trigger('chosen:updated');
                });
            }
        );
    },
    saveRoster: function () {
        let employees = $('#EmployeeIds').val();
        let shiftId = $('#ShiftIdPop').val();
        let FromMiti = $('#FromMiti').val();
        let ToMiti = $('#ToMiti').val();
        if (!employees || !shiftId || !FromMiti || !ToMiti) {
            common.displayError("All fields are required.");
            return;
        }
        let postData = [];
        let start = moment(dateMiti.getDateFromMiti(FromMiti));
        let end = moment(dateMiti.getDateFromMiti(ToMiti));
        employees.forEach(function (empId) {
            let d = start.clone();
            while (d <= end) {
                postData.push({
                    EmployeeId: empId,
                    Shift: shiftId,
                    Date: d.format('YYYY-MM-DD'),
                    isDayOff: shiftId == -1
                });
                d.add(1, 'days');
            }
        });
        $.ajax({
            url: rootPath + "hrm/setup/savedutyroster",
            method: "post",
            data: {
                model: postData,
                OfficeId: dutyRosterBulk.OfficeId,
                startDate: dutyRosterBulk.startDate,
                endDate: dutyRosterBulk.endDate
            },
            success: function (response) {
                common.handleMessage(response);
                dutyRosterBulk.popup.close();
            }
        });
    }
};
$(document).ready(function () {
    dutyRosterBulk.init();
});