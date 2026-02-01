(function ($) {
    $.fn.loadList = function (option) {
        if ($(this).length === 0)
            return;
        var param =
        {
            optionalLabel: localizer('-- Select --'),
            valueField: 'Id',
            textField: 'Name',
            raEmployeeDD: false,
            employeeDD: false,
            officeField: 'Office',
            empNoField: 'EmployeeNo',
            designationField: 'Designation',
            selectedValue: $(this).attr('data-value'),
            chosen: $(this).hasClass('chosen-select'),
            afterLoad: null
        };
        $.extend(param, option);
        let list = option.source;
        var html = '';
        if (param.optionalLabel) {
            html = '<option value="">' + param.optionalLabel + '</option>';
        }
        $(list).each(function () {
            let sleted = (eval("this." + param.valueField) == param.selectedValue);
            let selected = sleted ? 'selected' : '';
            if (param.raEmployeeDD) {
                html += '<option value="' + eval("this." + param.valueField) + '" ' + selected + ' >' + eval("this." + param.textField) + ' [' + eval("this." + param.empNoField) + ']' + ' </br>[' + eval("this." + param.officeField) + ']' + '[' + eval("this." + param.designationField) + ']' + '</option>';
            }
            else if (param.employeeDD) {
                html += '<option value="' + eval("this." + param.valueField) + '" ' + selected + ' >' + eval("this." + param.textField) + ' [' + eval("this." + param.empNoField) + ']' + '</option>';
            }
            else {
                html += '<option value="' + eval("this." + param.valueField) + '" ' + selected + ' >' + eval("this." + param.textField) + '</option>';
            }
        });
        $(this).html(html);
        if (param.chosen) {
            common.setChosen(this);
        }
        if (common.isFunction(param.afterLoad)) {
            param.afterLoad();
        }
    };
}(jQuery));
(function ($) {
    $.fn.loadTreeList = function (option) {
        if ($(this).length === 0)
            return;
        var param =
        {
            optionalLabel: localizer('-- Select --'),
            valueField: 'Id',
            textField: 'Name',
            selectedValue: $(this).attr('data-value'),
            chosen: $(this).hasClass('chosen-select'),
            afterLoad: null
        };
        $.extend(param, option);
        let list = option.source;
        var html = '';
        if (param.optionalLabel) {
            html = '<option value="">' + param.optionalLabel + '</option>';
        }
        $(list).each(function (e) {
            let sleted = (eval("this." + param.valueField) == param.selectedValue);
            let selected = sleted ? 'selected' : '';
            if (list[e].ParentId) {
                html += '<option value="' + eval("this." + param.valueField) + '" ' + selected + ' >&nbsp;&nbsp;&#8594;&nbsp;' + eval("this." + param.textField) + '</option>';
            }
            else {
                html += `<option class="headBold" value="` + eval("this." + param.valueField) + '" ' + selected + ' >' + eval("this." + param.textField) + `</option>`;
            }
        });
        $(this).html(html);
        if (param.chosen) {
            common.setChosen(this);
        }
        if (common.isFunction(param.afterLoad)) {
            param.afterLoad();
        }
        
    };
}(jQuery));

//submitForm
(function ($) {
    $.fn.submitForm = function (option) {
        $(this).unbind('submit').on("submit", function (e) {
            e.preventDefault();
            var options = {
                url: $(this).attr("action"),
                method: "post",
                frmData: new FormData(this),
                onSuccess: null,
                resetForm: true,
                beforeSend: null,
                isFormData: true
            };
            $.extend(options, option);
            $.validator.setDefaults({ ignore: ":hidden:not(select)" });
            let $form = $(this);
            $.validator.unobtrusive.parse($form);
            setTimeout(function () {
                if (common.isFunction(options.beforeSend)) {
                    let retVal = options.beforeSend(e, options);
                    if (!retVal)
                        return retVal;
                }
                var ajaxOptions = {
                    url: options.url,
                    method: options.method,
                    data: options.frmData,
                    beforeSend: function () {
                        common.lockForm($form);
                    },
                    complete: function () {
                        common.unlockForm($form);
                    },
                    success: function (response) {
                        common.unlockForm($form);
                        if (response.HasError) {
                            hideLoader();
                            common.handleError(response);
                            return false;
                        }
                        if (options.method === 'post') {
                            common.handleMessage(response, option.message);
                        }

                        if (common.isFunction(options.onSuccess)) {
                            options.onSuccess(response);
                        }
                        if (options.resetForm) {
                            common.resetForm($form);
                        }
                    },
                    error: function (error) {
                        hideLoader();
                        common.unlockForm($form);
                        common.handleError(error);
                    }
                };

                if (options.isFormData) {
                    $.extend(ajaxOptions, { contentType: false, processData: false });
                }

                var isValid = $form.valid();

                if (!isValid) {
                    return false;
                }
                $.ajax(ajaxOptions);
            },100)
           
        });
    };
}(jQuery));

//getReportData
(function ($) {
    $.fn.getReportData = function (option) {
        $(this).unbind('submit').on("submit", function (e) {
            e.preventDefault();
            var formData = $(this).serializeArray();
            var options = {
                url: $(this).attr("action"),
                method: "get",
                data: formData,
                onSuccess: null,
                resetForm: false,
                beforeSend: null
            };

            $.extend(options, option);
            let $form = $(this);
            $.validator.unobtrusive.parse($form);

            if (common.isFunction(options.beforeSend)) {
                //let retVal = option.beforeSend(e);
                //if (!retVal)
                //    return retVal;
                let retVal = options.beforeSend(e, options.data);
                if (retVal === false) return false;
            }

            var isValid = $(this).valid();

            if (!isValid) {
                return false;
            }

            $.ajax({
                url: options.url,
                method: options.method,
                data: options.data,
                beforeSend: function () {
                    common.lockForm($form);
                },
                complete: function () {
                    common.unlockForm($form);
                },
                success: function (response) {
                    common.validateResponse(response);
                    common.unlockForm($form);
                    if (response.HasError) {
                        hideLoader();
                        common.handleError(response);
                        return false;
                    }

                    if (common.isFunction(options.onSuccess)) {
                        options.onSuccess(response);
                    }
                },
                error: function (error) {
                    hideLoader();
                    common.unlockForm($form);
                    common.handleError(error);
                }
            });
            
        });
    };
}(jQuery));

var exportToExcel = (function () {
    var uri = 'data:application/vnd.ms-excel;base64,'
        , template = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8" /><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>{worksheet}</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table>{table}</table></body></html>'
        , base64 = function (s) { return window.btoa(unescape(encodeURIComponent(s))) }
        , format = function (s, c) { return s.replace(/{(\w+)}/g, function (m, p) { return c[p]; }) }
    return function (table, worksheet, fileName) {
        var ctx = { worksheet: worksheet || 'Worksheet', table: table.html() }
        var link = document.createElement("a");
        link.download = fileName + ".xls";
        link.href = uri + base64(format(template, ctx));
        link.click();
    };
})();

//exportDataToExcel
(function ($) {
    $.fn.exportDataToExcel = function (option) {
        $(this).unbind('click').on('click', function (e) {
            e.preventDefault();
            var printElement = $(this).attr('data-print-element');
            var reportTitle = $(this).attr("data-report-title");
            //template += "</head><body>";
            
            var $div = $('<div />');
            $div.html($(printElement).html());


            var data = {
                table: $div,
                worksheet: reportTitle,
                reportTitle: reportTitle
            };

            exportToExcel(data.table, data.worksheet, data.reportTitle);
        });
    };
}(jQuery));

(function ($) {
    $.fn.clearForm = function () {
        var validator = $(this).validate();
        validator.resetForm();

        $("input[type='text'],select,textarea,input[type='number']").not('[data-non-reset]').val('');

        $(".field-validation-error", this).html('');
        $(".field-validation-error", this).removeClass("field-validation-error").addClass("field-validation-valid");
    }
}(jQuery));


//PrintData
$(function () {
    $.fn.bindPrintElementEvent = function (landscape = false) {
        $(this).off("click").click(function (e) {
            e.preventDefault();
            var printElement = $(this).attr('data-print-element');
            var reportTitle = $(this).attr("data-report-title");
            var mywindow = window.open('', '_blank');

            mywindow.document.write('<html><head><title>' + reportTitle + '</title>');
            mywindow.document.write('<link rel="stylesheet" href="/common/styles/css/themes/lite-blue.css" />');
            mywindow.document.write('<link rel="stylesheet" href="/common/custom.css" />');
            if (landscape == true) {
                mywindow.document.write('<link rel="stylesheet" href="/common/printLandscape.css" type="text/css" />');
                mywindow.document.write('<link rel="stylesheet" href="/common/print_custom.css" />');
            }
            //mywindow.document.write('<style>@@page { size: auto;  margin: 5mm; } .btnPrint { margin: 10px 0; } #printablediv { position:relative; } .footer-template { position:relative; bottom:0;} </style>');
            mywindow.document.write("</head><body>");

            var $div = $('<div />');
            $div.html($(printElement).html());

            if (landscape == true) {
                $(".table-responsive", $div).removeClass("table-responsive");
                $(".table td, .table th", $div).css("padding", "0.3rem");
                $(".form-inline", $div).removeClass("form-inline");
            }
	    else {
		$(".table td, .table th", $div).css("padding", "0.3rem");
	    }

            //for canvas 
            var $canvas = $("canvas", $(printElement));
            if ($canvas.length > 0) {
                $canvas.each(function () {
                    var canvasImage = this.toDataURL();
                    var canvasID = $(this).attr("id");
                    $("<img src='" + canvasImage + "' />").insertAfter($("#" + canvasID, $div));
                    $("#" + canvasID, $div).remove();
                });
            }

            $("a", $div).removeAttr("href");
            $("[data-no-print]", $div).addClass("hide");
            $('th[data-no-print]', $div).addClass('hide');
            $('td[data-no-print]', $div).addClass('hide');
            $('span[data-no-print]', $div).addClass('hide');

            mywindow.document.write($div.html());
            //mywindow.document.write('<script type="text/javascript">window.document.close(); window.focus();window.print();window.close();<' + '/script>');
            mywindow.document.write('<script type="text/javascript">window.document.close(); window.focus();window.print();<' + '/script>');
            
            mywindow.document.write('</body></html>');
            $("[data-no-print]", $div).removeClass("hide");
        });
    };
});