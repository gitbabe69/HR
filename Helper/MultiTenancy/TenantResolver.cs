using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Helper.MultiTenancy
{
    public class TenantResolver
    {
        private readonly RequestDelegate _next;
        public TenantResolver(RequestDelegate next)
        {
            _next = next;
        }

        public async Task Invoke(HttpContext context , TenantStore store)
        {
            var httpRequest = context.Request;
            await store.SetCurrentTenantByDomain(httpRequest.Host.Host);
            await _next(context);
        }
    }
}
