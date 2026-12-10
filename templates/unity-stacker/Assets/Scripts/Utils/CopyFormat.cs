public static class CopyFormat
{
    public static string Format(string template, string key, object value)
    {
        if (string.IsNullOrEmpty(template)) return string.Empty;
        return template.Replace("{" + key + "}", value?.ToString() ?? string.Empty);
    }
}
