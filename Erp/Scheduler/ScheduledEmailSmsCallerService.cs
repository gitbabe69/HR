using Erp.Models;
using Hrm;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;


namespace Erp.Scheduler
{
    public class ScheduledEmailSmsCallerService : IHostedService
    {
        private IServiceScopeFactory _service;
        private Timer _timer;
        private readonly SMSHelper _smshelper;
        public ScheduledEmailSmsCallerService(SMSHelper smshelper)
        {
            _smshelper = smshelper;
        }
        public ScheduledEmailSmsCallerService(IServiceScopeFactory service)
        {
            _service = service;
        }

        public Task StartAsync (CancellationToken cancellationToken)
        {
            _timer = new Timer(CallScheduleAPI, null, TimeSpan.Zero, TimeSpan.FromSeconds(5));
            return Task.CompletedTask;
        }

        public Task StopAsync(CancellationToken cancellationToken)
        {
            _timer?.Change(Timeout.Infinite, 0);
            return Task.CompletedTask;
        }

        private void CallScheduleAPI(object state)
        {
            using (var scope = _service.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<HrmRepo>();
                var scheduleRecord = repo.GetScheduleEmailSMSRecord();
                if (scheduleRecord != null)
                {
                    bool result = false;
                    if (scheduleRecord.Type.ToLower() == "email" && !string.IsNullOrEmpty(scheduleRecord.Email))
                    {
                        var emailSetting = repo.GetInfoForEmail();
                        result = EmailHelper.SendEmailAsync(scheduleRecord.Email, scheduleRecord.Subject, scheduleRecord.Body, emailSetting).Result;
                        
                    }
                    else if (scheduleRecord.Type.ToLower() == "sms" && !string.IsNullOrEmpty(scheduleRecord.MobileNo))
                    {
                        result = _smshelper.SendSMSAsync(scheduleRecord.MobileNo, scheduleRecord.Body).Result;
                    }

                    repo.UpdateScheduleEmailSMS(scheduleRecord.Id, result ? 1 : 0);
                }
            }
        }
    }
}
