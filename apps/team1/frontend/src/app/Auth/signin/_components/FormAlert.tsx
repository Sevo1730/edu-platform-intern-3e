type FormAlertProps = {
  message: string;
};

export const FormAlert = ({ message }: FormAlertProps) => {
  return (
    <div className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
      {message}
    </div>
  );
};
