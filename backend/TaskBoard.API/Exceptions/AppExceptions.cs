namespace TaskBoard.API.Exceptions;

public class NotFoundException : Exception
{
    public NotFoundException(string message) : base(message) { }
}

public class ValidationFailedException : Exception
{
    public string Field { get; }

    public ValidationFailedException(string field, string message) : base(message)
    {
        Field = field;
    }
}