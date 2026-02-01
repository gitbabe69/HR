var rootPath = '/';
var gotVal = false;
var common = {
    setLocalStorage: function (key, val) {
        localStorage.setItem(key, val);
    },

    decimalHours: function (val) {
        if (val === null || val === undefined || isNaN(val)) return '';
        let hours = Math.floor(val); 
        let fraction = Math.round((val - hours) * 100) / 100;
        let minutes = Math.round((fraction) * 60); 

        if (minutes === 60) {
            hours++;
            minutes = 0;
        }
        return `${hours}hr ${minutes}m`;
    },

    getLocalStorage: function (key, number) {
        let val = localStorage.getItem(key);
        if (number && val)
            return parseNumber(val);
        return val;
    },

    setNoWrap: function (ctx) {
        $(ctx).find('th:not([wrap])').attr('nowrap', 'nowrap');
        $(ctx).find('td:not([wrap])').attr('nowrap', 'nowrap');
    },

    loaderHtml: '<p>System is Loading data...</p>',

    getWeek: function (weekDay) {
        let weekName = '';
        let weekDayNo = parseInt(weekDay);
        switch (weekDayNo) {
            case 1:
                weekName = 'आइतबार';
                break;
            case 2:
                weekName = 'सोमबार';
                break;
            case 3:
                weekName = 'मंगलबार';
                break;
            case 4:
                weekName = 'बुधबार';
                break;
            case 5:
                weekName = 'बिहिबार';
                break;
            case 6:
                weekName = 'शुक्रबार';
                break;
            case 7:
                weekName = 'शनिबार';
                break;
            default:
                weekName = '';
                break;
        }
        return weekName;
    },

    getYearList: function (ctx, selected, label) {
        let html = '';
        if (label !== false && label === null) {
            html = '<option value="">Year</option>';
        }
        else if (label !== null) {
            html += '<option value="">' + label + '</option>';
        }

        let nYear = dateMiti.getYear();
        let minYear = nYear === '' ? 2074 : (nYear - 50);
        let maxYear = nYear === '' ? 2080 : (nYear + 10);
        for (let i = minYear; i <= maxYear; i++) {
            let _selected = i === selected ? 'selected=""' : '';
            html += '<option value="' + i + '" ' + _selected + '>' + i + '</option>';
        }
        if (ctx) {
            $(ctx).html(html);
        }
        return html;
    },

    getMonthList: function (ctx, selected, label, iniValue) {
        let minValue = iniValue ? iniValue : 1;
        let maxValue = iniValue == 1 ? 12 : 15;

        let html = '';
        if (label !== false && label === null) {
            html = '<option value="">Month</option>';
        }
        else if (label !== null) {
            html += '<option value="">' + localizer(label) + '</option>';
        }
        let month = '';
        for (let i = minValue; i <= maxValue; i++) {
            let i1 = i == 12 ? i : i % 12;
            let _selected = i1 === selected ? 'selected=""' : '';
            month = i1 === 1 ? localizer('Baishakh') : i1 === 2 ? localizer('Jestha') : i1 === 3 ? localizer('Aashadh') : i1 === 4 ? localizer('Shrawan') : i1 === 5 ? localizer('Bhadra') : i1 === 6 ? localizer('Aashwin') : i1 === 7 ? localizer('Kartik') : i1 === 8 ? localizer('Mangsir') : i1 === 9 ? localizer('Paush') : i1 === 10 ? localizer('Magh') : i1 === 11 ? localizer('Falgun') : i1 === 12 ? localizer('Chaitra') : '';
            //month = i1 === 1 ? localizer('Baishakh') : i1 === 2 ? localizer('Jeth') : i1 === 3 ? localizer('Asar') : i1 === 4 ? localizer('Sawan') : i1 === 5 ? localizer('Bhadau') : i1 === 6 ? localizer('Ashoj') : i1 === 7 ? localizer('Kartik') : i1 === 8 ? localizer('Mangsir') : i1 === 9 ? localizer('Poush') : i1 === 10 ? localizer('Magh') : i1 === 11 ? localizer('Falgun') : i1 === 12 ? localizer('Chait') : '';
            html += '<option value="' + i1 + '" ' + _selected + '>' + month + '</option>';
        }
        if (ctx) {
            $(ctx).html(html);
        }
        return html;
    },

    getUnique: function (value, index, self) {
        return self.indexOf(value) === index;
    },

    initNpDateMask: function () {
        $(".mask-np-date").attr('autocomplete', "off");
        setTimeout(function () {
            common.setMask('.mask-np-date', '9999-99-99', 'yyyy-MM-dd');
            $('.mask-np-date').each(function () {
                var $this = $(this);
                $this.npdatepicker('destroy');
                $this.npdatepicker({
                    autoclose: true,
                    startDate: $this.attr("data-disable-before"),
                    endDate: $this.attr("data-disable-after"),
                }).on("changeDate", function () {
                    eval($this.attr("data-change"));
                });
                //var $this = $(this);
                //$this.nepaliDatePicker({
                //    npdMonth: true,
                //    npdYear: true,
                //    npdYearCount: 10,
                //    disableBefore: $this.attr("data-disable-before"),
                //    disableAfter: $this.attr("data-disable-after"),
                //    onChange: function () {
                //        if ($this.attr("data-change")) {
                //            eval($this.attr("data-change"));
                //        }
                //    }
                //});
            });
        }, 500);

        $(".mask-np-date").on("keyup", function (e) {
            if (e.keyCode === 46) {
                $(this).val(null);
            }
        });
    },


    setMask: function (ctx, mask, placeholder) {
        let _mask = mask ? mask : $(ctx).attr('data-mask') ? $(ctx).attr('data-mask') : '';
        let _placeholder = placeholder ? placeholder : $(ctx).attr('mask-placeholder') ? $(ctx).attr('mask-placeholder') : '';
        $(ctx).inputmask(_mask, {
            placeholder: _placeholder
        });
    },

    getSelectListText: function (ctx) {
        if (!ctx)
            return '';
        return $('option:selected', $(ctx)).text();
    },

    simulateTab: function () {
        $(document).on('keydown', '[simulate-tab]form input,select', function (e) {
            if (!$(e.target).hasClass('chosen-search-input')) {
                var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
                if (key === 13) {
                    var inputs = $(this).closest('form').find(':input:visible').not('[tabindex="-1"]').not('[cols="20"]').not('[disabled]');
                    inputs.eq(inputs.index(this) + 1).focus();
                    e.preventDefault();
                }
            }
        });
    },

    setSelectedByText: function (ctx, text) {
        let item = $(ctx).find('option').filter(function () { return $(this).html() === text; }).val();
        if (typeof item !== 'undefined') {

            $(ctx).val(item);
        }
    },

    toggleCollapse: function () {
        $(document).on('click', '[data-collapse]', function () {
            let target = $($(this).attr('data-collapse'));
            if (target) {
                if (target.is(':visible')) {
                    $(target).hide();
                }
                else {
                    $(target).show();
                }
            }
        });
    },

    getFormData: function (form) {
        if (!$(form).valid())
            return false;
        let arr = $(form).serializeArray();
        let retVal = {};

        $.each(arr, function (i, v) {
            retVal[v.name] = v.value;
        });
        return retVal;
    },

    getRandomText: function (len, upper) {
        let text = "";
        let possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let _len = len ? len : 5;
        for (let i = 0; i < _len; i++)
            text += possible.charAt(Math.floor(Math.random() * possible.length));
        if (!upper)
            return text.toLowerCase();
        return text.toUpperCase();
    },

    isFunction: function (input) {
        return typeof input === 'function';
    },

    userIsAdmin: function () {
        return true;
    },

    defaultImagePath: "/common/images/no-image.png",

    parseImagePath: function (path) {
        if (path)
            return path.replace('~', '');
        return common.defaultImagePath;
    },

    find: function (data, id) {
        if (id) {
            let _item = data.find(x => x.Id === parseInt(id));
            return _item ? _item : null;
        }
        else
            return null;
    },

    updateUrl: function (top, child) {
        const uParam = new URLSearchParams(window.location.search);
        const p = uParam.get('p');
        const c = uParam.get('c');
        if (p !== top || parseString(c) !== parseString(child)) {
            let data = {
                parent: top,
                child: child
            };
            let url = '?p=' + top + '&c=' + (child ? child : "");
            window.history.pushState(data, null, url);
        }
    },

    manageHistory: function () {
        const uParam = new URLSearchParams(window.location.search);
        const p = uParam.get('p');
        const c = uParam.get('c');
        if (p) {
            let parent = $('[data-nav="' + p + '"]');
            if (parent) {
                $(parent).first().trigger('click');
                let child = $('[data-subnav="' + c + '"]');
                if (child) {
                    $(child).trigger('click');
                }

                let parentMenu = $(parent).closest('.childNav');
                if (parentMenu) {
                    parentMenu = $('.nav-item[data-item="' + $(parentMenu).attr('data-parent') + '"]');
                    if (parentMenu) {
                        //parentMenu.trigger('mouseenter');
                    }
                }
            }
        }
        else {
            if (isAudit == "True" || isAudit == "true")
                return;

            if (permission.hasPermission("Administrator") || permission.hasPermission("OfficeAdministrator")) {
                if (sessionStorage.getItem('pis-status-01') === null) {
                    $.get('hrm/home/GetPISVersion', function (response) {
                        sessionStorage.setItem('pis-status-01', response);
                        if (response) {
                            $("[data-nav='employee']").click();
                        } else {
                            $("[data-nav='dashboard']").click();
                        }
                    });
                } else if (sessionStorage.getItem('pis-status-01') === 'true') {
                    $("[data-nav='employee']").click();
                } else {
                    $("[data-nav='dashboard']").click();
                }
            }
            else {
                $("[data-nav='employee-dashboard']").click();
            }
        }

        //common.activateModule();
    },

    launch: function () {
        this.toggleCollapse();

        $(document).on('keyup search', 'input[data-search]', function () {
            let target = $(this).attr('data-search');
            let input = $(this);
            if (target) {
                $(target).find('tr').filter(function () {
                    $(this).toggle($(this).text().toLowerCase().indexOf(input.val().toLowerCase()) > -1);
                });
            }
            if (input.val() !== '') {
                $(input).addClass('hasvalue');
            } else {
                $(input).removeClass('hasvalue');
            }
        });

        $(document).on('click', '.childNav [data-nav]', function () {
            $(this).closest('.sidebar-left-secondary.open').removeClass('open');
            $('.sidebar-overlay').removeClass('open');
        });

        $(document).on('click', '[data-dismiss="modal"]', function () {
            $(this).closest('.jconfirm-open').find('.btn-close-modal').trigger('click');
        });

        $(document).on('click', 'button.button-fullscreen', function () {
            toastr.clear();
            if ($(this).closest('[parent-section]').length > 0) {
                $(this).closest('[parent-section]').toggleClass('full-screen');
            }
            else {
                $(this).closest('.card').toggleClass('full-screen');
            }
            if ($('.card.full-screen').length > 0) {
                common.displayInfoMessage('Press <span class="key">Esc</span> to exit full screen.');
            }
        });

        $(document).on('dblclick', '.card-header', function () {
            $(this).find('.button-fullscreen').trigger('click');
        });

        $(document).on('keydown', function (e) {
            if (e.keyCode === 27 && $('.card.full-screen').length > 0) {
                $('.card.full-screen').removeClass('full-screen');
                toastr.clear();
            }
        });

        $(document).on('click', '[export-to-excel]', function () {
            $(this).exportDataToExcel({

            });
        });

        $(document).on('click', '[print-data]', function () {
            let ctx = '';
            if ($('[data-section="parent"]').length > 0) {
                ctx = $(this).closest('[data-section="parent"]').find('[report-data]');
                if ($(ctx).length === 0) {
                    ctx = $('[data-section="parent"]');
                }
            }
            else {
                ctx = $('[work-space]').find('[report-data]');
            }
            if (!ctx) {
                ctx = $(this).closest('[work-space]').find('table');
            }

            if ($(ctx).length > 0) {
                g = document.createElement('div');
                let html = '<link href="common/print.common.css" rel="stylesheet">';
                if ($('.card-title').length > 0) {
                    html += '<h2>' + $('.card-title').text() + '</h2>';
                }
                else {
                    html += '<h2>' + $('.page-title').text() + '</h2>';
                }
                html += $(ctx).html();
                $(g).html(html);

                $('input,select', $(g)).each(function () {
                    let id = $(this).attr('id');
                    let prevVal = $('#' + id).val();
                    if (!prevVal)
                        prevVal = '-';
                    $('#' + id, $(g)).val(prevVal);
                });

                setTimeout(function () {
                    $(g).find('.fa').remove();
                    $(g).find('.req-flag').remove();
                    $(g).find('[no-print]').remove();
                    $(g).find('[no-print]').remove();
                    $("a", $(g)).removeAttr("href");
                    $("button", $(g)).remove();

                    $("th", $(g)).attr("nowrap", true);
                    $(g).printThis({
                        importCSS: true,
                        importStyle: true
                    });
                }, 10);
            }
        });

        $(document).on('focus', 'input[date-format="MM-yyyy"],input[date-format="yyyy-MM-dd"]', function () {
            $(this).select();
        });

        $(document).on('click', '[area-collapse]', function (e) {
            let target = $(this).attr('area-collapse');
            if ($(target)) {
                if ($(target).is(':visible')) {
                    $(target).hide('slow');
                } else {
                    $(target).show('slow');
                }
            }
        });

        $(document).on('focus', 'input[haserror="true"]', function () {
            $(this).select();
        });

        this.simulateTab();
    },

    setChosen: function (ctx, optionalLabel) {
        if ($(ctx).length === 0)
            return false;
        $(ctx).attr('data-placeholder', optionalLabel);
        $(ctx).chosen('destroy');
        $(ctx).chosen({
            width: '100%',
            allow_single_deselect: true,
            no_results_text: "Oops, nothing found!"
        });
        $(ctx).chosen('update');
    },

    handleMessage: function (response, message) {
        if (response.HasError && response.Message) {
            common.displayError(response.Message);
            if (response.Key) {
                $('[data-valmsg-for="' + response.Key + '"]').html('<span for="' + response.Key + '">' + response.Message + '</span>');
                $('[data-valmsg-for="' + response.Key + '"]').removeClass('field-validation-valid');
                $('[data-valmsg-for="' + response.Key + '"]').addClass('field-validation-error');
                $('#' + response.Key).addClass('input-validation-error');
                $('#' + response.Key).focus();
            }
        }
        else if (!response.HasError && !message) {
            common.displayMessage('Successfully processed your request.');
        } else if (!response.HasError && message) {
            common.displayMessage(message);
        } else if (response.HasError) {
            common.displayError('Unable to process your request, Please try again later.');
        }
    },

    displayDelete: function (response, message) {
        if (response.PostAction) {
            this.displayPostActionMessage(response.PostAction);
        } else if (response.HasError) {
            if (response.Message) {
                this.displayError(response.Message);
            } else {
                this.handleError(response);
            }
        } else if (!response.HasError && message) {
            this.displayMessage(message);
        } else if (message) {
            this.displayMessage(message);
        } else {
            this.displayMessage(messaging.deletedMessage);
        }
    },

    handleError: function (response) {
        if (response.Key) {
            $('[data-valmsg-for="' + response.Key + '"]').html('<span for="' + response.Key + '">' + response.Message + '</span>');
            $('[data-valmsg-for="' + response.Key + '"]').removeClass('field-validation-valid');
            $('[data-valmsg-for="' + response.Key + '"]').addClass('field-validation-error');
            $('#' + response.Key).addClass('input-validation-error');
            $('#' + response.Key).focus();
        }

        if (response.Message) {
            toastr.error(response.Message, 'Error!!!', {
                positionClass: "toast-top-right",
                progressBar: true,
                timeOut: 10000
            });
        } else if (response && response.responseJSON && response.responseJSON.message) {
            toastr.error(response.responseJSON.message, 'Error!!!', {
                positionClass: "toast-top-right",
                progressBar: true,
                timeOut: 10000
            });
        }
        else {
            toastr.error('Unable to process your request. Please try again later.', 'Error!!!', {
                positionClass: "toast-top-right",
                progressBar: true,
                timeOut: 10000
            });
        }
    },

    displayMessage: function (message, title) {
        toastr.clear();
        toastr.success(message, title, {
            positionClass: "toast-top-right",
            progressBar: true,
            timeOut: 10000
        });
    },

    displayInfoMessage: function (message, title) {
        toastr.clear();
        toastr.info(message, title, {
            positionClass: "toast-top-center",
            timeOut: 2000
        });
    },

    displayError: function (message, title) {
        toastr.clear();
        toastr.error(message, title ? title : 'Error!!!', {
            positionClass: "toast-top-right",
            progressBar: true,
            timeOut: 10000
        });
    },

    displayPostActionMessage: function (message, title) {
        toastr.clear();
        toastr.info(message, title ? title : 'Error!!!', {
            positionClass: "toast-top-right",
            progressBar: true,
            timeOut: 10000,
            extendedTimeOut: 10000
        });
    },

    validateForm: function (form) {
        common.parseAttr(form);
        common.initElementType(form);
    },

    formIsValid: function (form, button) {
        if (button) {
            $(document).on('click', $(button), function () {
                $.validator.unobtrusive.parse($(form));
                var isValid = $(form).valid();

                if (!isValid) {
                    return false;
                }
                return true;
            });
        } else if (form) {
            $.validator.unobtrusive.parse($(form));
            var isValid = $(form).valid();

            if (!isValid) {
                return false;
            }
            return true;
        }
        return false;
    },

    submitForm: function (form, action, reset) {
        form.unbind('submit').on('submit', function (e) {
            e.preventDefault();
            if (!$(this).valid())
                return false;
            let data = $(this).serialize();
            $.ajax({
                url: action,
                method: "post",
                data: data,
                beforeSend: function () {
                    common.lockForm(form);
                },
                complete: function () {
                    common.unlockForm(form);
                },
                success: function (result) {
                    common.unlockForm(form);
                    if (reset)
                        common.resetForm(form);
                    common.handleMessage(result);
                },
                error: function (error) {
                    common.handleError(error);
                }
            });
            hideLoader();
        });
    },

    applyTextEditorLite: function (form) {
        $('.text-workshop', $(form)).each(function () {
            $(this).summernote('destroy');
            $(this).summernote({
                minHeight: 100,
                maxHeight: '100vh',
                focus: false,
                popover: {
                    image: [],
                    link: [],
                    air: []
                },
                toolbar: [
                    ['formatting', ['fontsize', 'bold', 'italic']],
                    ['size', ['underline', 'color', 'clear', 'fullscreen']]
                ],
                disableDragAndDrop: true
            });
        });
    },

    validateResponse: function (response) {
        if (response && response.redirectUrl) {
            location.href = response.redirectUrl;
            return false;
        }
        return true;
    },

    setTitle: function (value) {
        $('[data-area="page-title"] [data-title]').html(value);
        $('[data-area="page-title"]').show();
    },

    hideTitle: function () {
        $('[data-area="page-title"]').hide();
    },

    lockForm: function (form) {
        $('[data-temp-field]').remove();
        var btn = $(form).find(':submit');
        setTimeout(function () {
            if (!gotVal) {
                let l = Ladda.create(btn[0]);
                l.start();
            }
        }, 2000);
        $(btn[0]).attr('disabled', 'disabled');
    },

    unlockForm: function (form) {
        $('[data-temp-field]').remove();
        gotVal = true;
        var btn = $(form).find(':submit');
        let l = Ladda.create(btn[0]);
        l.stop();
        $(btn[0]).attr('disabled', false);
    },

    lockButton: function (btn) {
        $(btn).attr('disabled', 'disabled');
        setTimeout(function () {
            if (!gotVal) {
                let l = Ladda.create(btn[0]);
                l.start();
            }
        }, 2000);
    },

    unlockButton: function (btn) {
        gotVal = true;
        let l = Ladda.create(btn[0]);
        if (l) {
            l.stop();
        }
        $(btn).attr('disabled', false);
    },

    resetForm: function (form) {
        $(form).find(":input[type='checkbox']").attr('checked', false);
        $(form).find("#Id").val('');
        $(form).trigger('reset');
        $('option[selected]', $(form)).removeAttr('selected');
        $('option[value=""]', $(form)).val('');
        $(form).find('.ladda-label').text('Save');
        $(form).find('.chosen-select').chosen('destroy');
        $(form).find('.chosen-select').chosen('update');
    },

    initElementType: function (ctx) {
        $(':input[type="number"],:input.number', ctx).each(function () {
            let $ctx = $(this);
            $ctx.attr('min', $ctx.attr('min') ? $ctx.attr('min') : '0');
            $ctx.attr('step', $ctx.attr('step') ? $ctx.attr('step') : '1');
            $ctx.attr('type', 'number');
            $(this).on('focus', function () {
                $(this).select();
            });
        });
    },

    readonlyForm: function (form) {
        $('input[type=password],input[type=time],input[type=date],input[type=email],input[type=text],textarea,input[type=number],select,input[type=hidden],input[type=checkbox]', $(form)).each(function () {
            $(this).attr("disabled", true);
        });
    },

    parseAttr: function (form) {
        $('input[type=password],input[type=time],input[type=date],input[type=email],input[type=text],textarea,input[type=number],select,input[type=hidden]', $(form)).each(function () {
            let name = $(this).attr('id');
            let id = $(this).attr('id') + '_' + (new Date().getMilliseconds());

            if ($(this).attr('data-label') && $(this).closest('div').find('label').length === 0) {
                $(this).closest('div').prepend('<label for="' + id + '">' + $(this).attr('data-label') + '</label>');
            }
            let label = $('label[for="' + id + '"]', $(form));
            let text = label.length ? label.get(0).firstChild.textContent : '';


            if (!$(this).attr('name')) {
                $(this).attr('name', name);
            }

            if ($(this).attr("data-req"))
                $(this).attr('data-val', true);

            if ($(this).attr('type') === 'Email' || $(this).attr('type') === 'email') {
                $(this).attr('data-val-email', 'Not a valid email address.');
                $(this).attr('data-val-regex', 'Not a valid email address.');
            }

            if ($(this).attr('type') === 'number') {
                $(this).attr('data-val-number', 'The field ' + text + ' must be a number.');
            }

            if ($(this).attr('data-req')) {
                if (!$(this).attr('data-val-required')) {
                    $(this).attr('data-val-required', 'The ' + text + ' field is requierd.');
                }
            } else {
                //$(this).removeAttr('data-val-required');
            }
            if (!$(this).attr('placeholder') && $(this).attr('type') !== 'hidden') {
                $(this).attr('placeholder', text);
            }
            if ($(this).closest('[parent]').length > 0) {
                $(this).closest('[parent]').append('<span class="field-validation-valid" data-valmsg-for="' + id + '" data-valmsg-replace="true"></span>');
            }
            else if (!$(this).is(":hidden") && $(this).closest('div').find('[data-valmsg-for="' + id + '"]').length === 0) {
                $(this).closest('div').append('<span class="field-validation-valid" data-valmsg-for="' + id + '" data-valmsg-replace="true"></span>');
            }
            if ($(this).attr('data-req')) {
                label.append('<span class="req-flag">*</span>');
            }
            if ($(this).hasClass('fcr')) {
                $(this).removeClass('fcr');
                $(this).addClass('form-control-rounded');
            }
            if ($(this).hasClass('fc')) {
                $(this).removeClass('fc');
                $(this).addClass('form-control');
            }
            if ($(this).hasClass('fc-sm')) {
                $(this).removeClass('fc-sm');
                $(this).addClass('form-control-sm');
            }

        });
        if ($(form).find(":submit").hasClass('ladda-button')) {
            $(form).find(':submit').attr('data-style', 'expand-left');
            let btnText = $(form).find(':submit').text();
            $(form).find(':submit').html('<span class="ladda-label">' + btnText + '</span>');
        }
        setTimeout(function () {
            $(form).removeData("validator").removeData("unobtrusiveValidation");
            $.validator.unobtrusive.parse($(form));
            common.initNpDateMask();
        }, 200);

        $(form).find('a').attr('tabindex', -1);
        $.validator.setDefaults({ ignore: ":hidden:not(select)" });
    },

    parseToJson: function (response, json) {
        if (response && typeof response !== 'object') {
            json = JSON.parse(response);
        }
        return json;
    },

    setWorkspace: function (value) {
        $('[work-space]').html(value);
    },

    setSubEntry: function (value) {
        $('.sub-module-annex').remove();
        $('[data-area="entry"]').html(value);
    },

    setSubList: function (value, module) {
        $('.sub-module-annex').remove();
        $('[data-area="list"]').html(value);
        $('[data-area="list"]').attr('data-module', module);
    },

    subLayoutExists: function (module) {
        let sub = $('[data-area="list"][data-module="' + module + '"]');
        return sub && sub.children().length > 0;
    },

    closePopup: function (frm) {
        $(frm).closest('.jconfirm-open').find('.btn-close-modal').trigger('click');
    },

    populateData: function (frm, data, saveBtnTxt) {
        common.resetForm($(frm));
        saveBtnTxt = saveBtnTxt === undefined ? false : saveBtnTxt;
        if (data) {
            $.each(data, function (key, value) {
                let ctrl = $('[name=' + key + ']', $(frm));
                switch (ctrl.prop("type")) {
                    case "radio":
                    case "checkbox":
                        ctrl.attr('checked', value);
                        break;
                    case "file":
                        ctrl.val();
                        break;
                    default:
                        ctrl.val(value);
                }
            });
            this.toggleSubmitButtonText($(frm), saveBtnTxt);
        }
    },

    populateImage(ctx, value) {
        if ($(ctx)) {
            $(ctx).attr('src', common.defaultImagePath);
            if (value) {
                $(ctx).attr('src', value);
            }
        }
    },

    populateCheckbox(ctx, value) {
        if ($(ctx)) {
            if (value === true) {
                $(ctx).attr('checked', true);
            }
            else {
                $(ctx).removeAttr('checked');
            }
        }
    },

    populateMultiSelect: function (ctx, data, key) {
        if (data && $(ctx)) {
            data = common.parseToJson(data);
            $(data).each(function () {
                if (key) {
                    let val = eval("this." + key);
                    let opt = $('option[value=' + val + ']', $(ctx));
                    opt.attr('selected', 'selected');
                } else {
                    let opt1 = $('option[value=' + this + ']', $(ctx));
                    opt1.attr('selected', 'selected');
                }
            });
        }
        if ($(ctx) && $(ctx).hasClass('chosen-select')) {
            common.setChosen(ctx);
        }
    },

    updateModel: function (data, id, model) {
        $(data).each(function (idx) {
            if (this.Id === parseInt(id)) {
                data[idx] = model;
                return false;
            }
        });
    },


    deleteData: function (url, name, onSuccess, onError) {
        $.alert({
            title: localizer('Confirm to delete!'),
            icon: 'fa fa-spinner fa-spin',
            escapeKey: true,
            backgroundDismiss: true,
            content: name === undefined ? localizer('You are about to delete this record. Are you confirm?') : localizer('You are about to delete') + ' <b><i><span style="color:red"><u>' + name + '</u></span></i></b> ' + localizer('. Are you confirm?'),
            buttons: {
                btnDelete: {
                    text: localizer('Delete'),
                    btnClass: 'btn-red',
                    action: function () {
                        $.ajax({
                            url: url,
                            method: "post",
                            success: function (response) {
                                common.validateResponse(response);
                                common.displayDelete(response);
                                if (!response.HasError) {
                                    if (typeof onSuccess === 'function') {
                                        onSuccess(response);
                                    }
                                }
                            },
                            error: function (response) {
                                if (typeof onError === 'function') {
                                    onError(response);
                                }
                                else {
                                    common.handleError(response);
                                }
                            }
                        });
                    }
                },
                Cancel: {
                    text: localizer('Cancel')
                }
            },
            animation: 'zoom',
            closeAnimation: 'scale'
        });
    },

    toggleSubmitButtonText: function (frm, save) {
        let btn = $(frm).find(':submit');
        if (btn.find(".ladda-label").length > 0) {
            btn = btn.find('.ladda-label');
        }

        btn.text(save === true ? localizer('Save') : localizer('Edit'));
    },

    hideSidebar: function () {
        $('.sidebar-indigo').removeClass('sidenav-open');
    },

    activateNav: function (ctx, noroute) {
        common.hideTitle();
        $('.nav-item').removeClass('active');
        $('.nav-item').removeAttr('active');
        $('.anchor[data-nav]').removeClass('active');
        if ($(ctx).closest('.submenu-area').length > 0) {
            let parent = $(ctx).closest('.submenu-area').attr('data-parent');
            if (parent) {
                $('.nav-item.active[data-item]').removeClass('active');
                $('[data-item="' + parent + '"]').addClass('active');
                $('.submenu-area[data-parent="' + parent + '"]').show();
            }
        }
        let parent = $(ctx).closest('[data-parent]');
        if (parent) {
            parent = parent.attr('data-parent');
            $('.nav-item[data-item="' + parent + '"]').addClass('active');
        }
        $(ctx).addClass('active');
        if (!noroute) {
            let p = $(ctx).attr('data-nav');
            this.updateUrl(p);
        }
    },

    activateSubNav: function (ctx, noroute) {
        $('[data-subnav]').removeClass('active');
        $(ctx).addClass('active');
        if (!noroute) {
            let p = $(ctx).attr('data-parent');
            let c = $(ctx).attr('data-subnav');
            if (p && c) {
                this.updateUrl(p, c);
            }
        }
    },

    activateAnnex: function (ctx) {
        $('[data-annex]').removeClass('active');
        $(ctx).addClass('active');
    },

    parseResponse: function (response, onSuccess, nowrap) {
        if (response && !response.HasError && response.Response) {
            if (typeof onSuccess === 'function') {
                if (typeof response.Response === 'object') {
                    onSuccess(response.Response);
                } else {
                    onSuccess(JSON.parse(response.Response));
                }
            }
        } else {
            onSuccess(new Array());
        }

        if (nowrap !== false) {
            $('td:not([nowrap])').each(function () {
                if (!$(this).attr('child')) {
                    $(this).attr('nowrap', true);
                }
            });
        }
    },

    pad: function (num, size) {
        var s = num + "";
        while (s.length < size) s = "0" + s;
        return s;
    },

    convertToSentenceCase: function (val) {
        if (!val)
            return val;
        let returnVal = '';
        for (let i = 0; i < val.length; i++) {
            let ch = val.charAt(i);
            if (i === 0)
                ch = ch.toUpperCase();
            let prev = val.charAt(i - 1);
            let space = ' ';
            if (prev)
                space = prev === prev.toUpperCase() && ch === ch.toUpperCase() ? '' : ' ';
            if (ch === ch.toUpperCase()) {
                returnVal += space + ch;
            } else {
                returnVal += ch;
            }
        }

        return returnVal.replace('  ', ' ').trim();
    }
};

var messaging = {
    deactivateButtonText: 'Deactivate',
    deactivateTitle: 'Confirm to deactivate!',
    deactivateContent: 'You are about to deactivate this record. Are you confirm?',
    deactivateMessage: 'Record deactivated successfully.',

    deleteButtonText: 'Delete',
    cancelButtonText: 'Cancel',
    deleteTitle: 'Confirm to delete!',
    deleteContent: 'You are about to delete this record. Are you confirm?',
    deletedMessage: 'Record deleted successfully.'
};

function parseNAString(val) {
    if (val === null)
        return 'N/A';
    return htmlEncode(val);
}

function parseString(val) {
    if (val === null)
        return '';
    return htmlEncode(val);
}

function parseHtml(val) {
    if (!val)
        return '';
    return val;
}

function isNullOrEmpty(val) {
    if (!val || val === '' || val === null || val === undefined)
        return true;
    return false;
}

function isNumber(val) {
    if (val === null || val === '')
        return true;

    let _num = val.trim().replace('.', '');
    var s = _num.replace(/\,/g, '');
    return !isNaN(s);
}

function htmlEncode(value) {
    return $('<div/>').text(value).html();
}

function parsePhone(val) {
    if (val === null || !val)
        return '';
    let vals = val.split(',');
    let retVal = '';
    $(vals).each(function () {
        retVal += " <a class='call' href='tel:" + htmlEncode(this.trim()) + "'><span class='fa fa-phone-square'></span> " + htmlEncode(this.trim()) + "</a>";
    });
    return retVal;
}

function parseEmail(val) {
    if (val === null || !val)
        return '';
    let vals = val.split(',');
    let retVal = '';
    $(vals).each(function () {
        retVal += " <a class='email' href='mailto:" + htmlEncode(this.trim()) + "'><span class='fa fa-envelope-open'></span> " + htmlEncode(this.trim()) + "</a>";
    });
    return retVal;
}

function parseNumberOnly(val) {
    if (!val)
        return '';
    if (isNaN(val))
        return '';

    let num = parseFloat(val);
    if (num !== 0)
        return num;
    return '';
}

function parseNumber(val) {
    if (!val)
        return 0;
    if (isNaN(val))
        return 0;
    return parseFloat(val);
}

function parseNumberCsv(n, fix) {
    if (!fix)
        fix = 2;
    else
        fix = parseNumber(fix);

    if (n === null)
        return "0.00";
    if (isNaN(n))
        return "0.00";

    if (n.toString().split('.').length !== fix) {
        n = n + '.00';
    }

    n = parseFloat(n).toFixed(fix);
    let deci = n.split('.');
    let retVal = Number(deci[0]).toLocaleString('np');
    retVal += '.' + deci[1];
    return retVal;
}

function parseNumberOnlyCsv(n, fix) {
    if (!fix)
        fix = 2;
    else
        fix = parseNumber(fix);

    if (n === null)
        return "";
    if (isNaN(n))
        return "";
    if (n === 0)
        return '';

    if (n.toString().split('.').length !== fix) {
        n = n + '.00';
    }

    n = parseFloat(n).toFixed(fix);
    let deci = n.split('.');
    let retVal = Number(deci[0]).toLocaleString('np');
    retVal += '.' + deci[1];
    return retVal;
}

function getFilePath(val) {
    if (!val)
        return null;
    return val.replace('~', '');
}

var placeholderImage = '/content/images/placeholder-image.png';

$(document).ready(function () {
    common.launch();
});

window.onpopstate = function (e) {
    if (e.state) {
        common.manageHistory();
    }
};

function showLoader() {
    $('.loader').show();
}
function hideLoader() {
    $('.loader').hide();
    $('.ladda-spinner').hide();
}


$.ajaxSetup({
    error: function (xhr, status, err) {
        if (xhr.status == 401) {
            window.location.reload();
        }
    }
})

//string replace all
String.prototype.replaceAll = function (search, replacement) {
    var target = this;
    return target.replace(new RegExp(search, 'g'), replacement);
};
//});

function loadAMC() {
    var isPaused = sessionStorage.getItem('IsPaused');
    var message = sessionStorage.getItem('Message');
    var isPopedUp = sessionStorage.getItem('IsPopedUp') || "false";
    if (isPaused === "false" && isPopedUp === "false") {
        if (message === "" || message === null) {
            $("#amcModal").modal('hide');
        }
        else {
            $("#amcModal").modal('show');
            $(".amcMessage").html(message);

            var timeleft = 45;
            var downloadTimer = setInterval(function () {
                timeleft--;
                //$("#amcModal").find("#modal-countdown").text(`I will close in ${timeleft} nseconds`);
                $("#amcModal").find("#modal-countdown").text(timeleft);
                if (timeleft <= 0)
                    clearInterval(downloadTimer);
            },1000);

            setTimeout(function () {
                sessionStorage.setItem('IsPopedUp', 'true');
                $("#amcModal").modal('hide');
            }, 45000)

        }
    }
    //else {
    //    sessionStorage.removeItem('Message');
    //    sessionStorage.removeItem('IsPaused');
    //}
}

function formatAMPM(date) {
    var hours = date.getHours();
    var minutes = date.getMinutes();
    var ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0' + minutes : minutes;
    var strTime = hours + ':' + minutes + ' ' + ampm;
    return strTime;
}


