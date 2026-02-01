using Helper;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.ModelBinding.Binders;
using Microsoft.AspNetCore.Mvc.ModelBinding.Metadata;
using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace Erp
{
    public class TrimModelBinder : IModelBinder
    {
        private readonly IModelBinder FallbackBinder;
        public TrimModelBinder(IModelBinder fallbackBinder)
        {
            FallbackBinder = fallbackBinder ?? throw new ArgumentNullException(nameof(fallbackBinder));
        }
        public Task BindModelAsync(ModelBindingContext bindingContext)
        {
            if (bindingContext == null)
            {
                throw new ArgumentNullException(nameof(bindingContext));
            }
            var valueProviderResult = bindingContext.ValueProvider.GetValue(bindingContext.ModelName);

            if (valueProviderResult != null && valueProviderResult.FirstValue is string str && !string.IsNullOrEmpty(str))
            {
                str = str.Trim();
                str = str.Contains("\n") ? str : Regex.Replace(str, @"\s+", " ");

                bindingContext.Result = ModelBindingResult.Success(str);
                return Task.CompletedTask;
            }
            return FallbackBinder.BindModelAsync(bindingContext);
        }
    }

    public class TrimModelBinderProvider : IModelBinderProvider
    {
        [Obsolete]
        public IModelBinder GetBinder(ModelBinderProviderContext context)
        {
            if (context == null)
            {
                throw new ArgumentNullException(nameof(context));
            }

            var attributes = ((DefaultModelMetadata)context.Metadata).Attributes.PropertyAttributes;
            
            if (!context.Metadata.IsComplexType && context.Metadata.ModelType == typeof(string) && (attributes == null || !attributes.Any(x => x is IncludeWhitespaceAttribute)))
            {
                return new TrimModelBinder(new SimpleTypeModelBinder(context.Metadata.ModelType, null));
            }
            return null;
        }
    }
}