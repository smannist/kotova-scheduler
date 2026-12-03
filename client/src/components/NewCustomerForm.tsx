import { useId } from "react";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { NativeSelect, NativeSelectOption } from "./ui/native-select";

import {
  clearValidity,
  onlyDigits,
  showFinnishValidity,
} from "../format/validity";

import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "./ui/field";

import type { useNewCustomerForm } from "../hooks/useNewCustomerForm";

type NewCustomerFormProps = {
  form: ReturnType<typeof useNewCustomerForm>;
  areas: string[];
};

export const NewCustomerForm = ({ form, areas }: NewCustomerFormProps) => {
  const id = useId();

  return (
    <form
      className="rounded-xl border border-primary/10 bg-primary/5 p-4"
      onInvalidCapture={showFinnishValidity}
      onInputCapture={clearValidity}
      onSubmit={(event) => {
        event.preventDefault();
        void form.save();
      }}
    >
      <FieldSet>
        <FieldLegend>Lisää asiakas</FieldLegend>
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${id}-first-name`}>Etunimi</FieldLabel>
            <Input
              id={`${id}-first-name`}
              placeholder="Mikko"
              required
              maxLength={50}
              autoComplete="off"
              className="bg-surface"
              value={form.draft.firstName}
              onChange={(event) =>
                form.updateDraft({ firstName: event.target.value })
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-last-name`}>Sukunimi</FieldLabel>
            <Input
              id={`${id}-last-name`}
              placeholder="Mallikas"
              required
              maxLength={50}
              autoComplete="off"
              className="bg-surface"
              value={form.draft.lastName}
              onChange={(event) =>
                form.updateDraft({ lastName: event.target.value })
              }
            />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor={`${id}-street`}>Katuosoite</FieldLabel>
            <Input
              id={`${id}-street`}
              required
              maxLength={100}
              autoComplete="off"
              placeholder="Kalliorinne 5 A 3"
              className="bg-surface"
              value={form.draft.streetAddress}
              onChange={(event) =>
                form.updateDraft({ streetAddress: event.target.value })
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-postal-code`}>Postinumero</FieldLabel>
            <Input
              id={`${id}-postal-code`}
              placeholder="00530"
              required
              inputMode="numeric"
              pattern="[0-9]{5}"
              maxLength={5}
              autoComplete="off"
              title="Viisi numeroa, esim. 00530"
              className="bg-surface"
              value={form.draft.postalCode}
              onChange={(event) =>
                form.updateDraft({ postalCode: onlyDigits(event.target.value) })
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-city`}>Kaupunki</FieldLabel>
            <Input
              id={`${id}-city`}
              pattern="\p{L}+([ \-]\p{L}+)*"
              title="Vain kirjaimia, esim. Helsinki tai Mänttä-Vilppula"
              placeholder="Helsinki"
              required
              maxLength={60}
              autoComplete="off"
              className="bg-surface"
              value={form.draft.city}
              onChange={(event) =>
                form.updateDraft({ city: event.target.value })
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-area`}>Alue</FieldLabel>
            <NativeSelect
              id={`${id}-area`}
              required
              className="w-full bg-surface"
              value={form.draft.area}
              onChange={(event) =>
                form.updateDraft({ area: event.target.value })
              }
            >
              <NativeSelectOption value="" disabled>
                Valitse alue
              </NativeSelectOption>
              {areas.map((area) => (
                <NativeSelectOption key={area} value={area}>
                  {area}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-size`}>Asunnon koko (m²)</FieldLabel>
            <Input
              id={`${id}-size`}
              placeholder="85"
              required
              inputMode="numeric"
              pattern="[1-9][0-9]{1,2}|1000"
              maxLength={4}
              autoComplete="off"
              title="Koko neliömetreinä, 10–1000"
              className="bg-surface"
              value={form.draft.squareMeters}
              onChange={(event) =>
                form.updateDraft({
                  squareMeters: onlyDigits(event.target.value),
                })
              }
            />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor={`${id}-notes`}>Lisätiedot</FieldLabel>
            <Input
              id={`${id}-notes`}
              maxLength={500}
              placeholder="Lemmikit, avaimet"
              className="bg-surface"
              value={form.draft.notes}
              onChange={(event) =>
                form.updateDraft({ notes: event.target.value })
              }
            />
          </Field>
        </FieldGroup>
        {form.errorMessage && (
          <Alert variant="destructive">
            <AlertDescription>{form.errorMessage}</AlertDescription>
          </Alert>
        )}
        <div className="flex gap-2">
          <Button type="submit" disabled={form.isSaving}>
            Tallenna asiakas
          </Button>
          <Button type="button" variant="outline" onClick={form.close}>
            Peruuta
          </Button>
        </div>
      </FieldSet>
    </form>
  );
};
