from pathlib import PurePosixPath

from django.core.exceptions import SuspiciousFileOperation
from django.http import FileResponse

from rest_framework.decorators import action
from rest_framework.exceptions import NotFound


# Controlled admission notice downloads

class AdmissionNoticeDownloadMixin:

    @action(
        detail=True,
        methods=["get"],
        url_path="notice",
        url_name="notice",
    )
    def notice(self, request, pk=None):

        # Resolve the admission window using the
        # current ViewSet's queryset and permissions.

        window = self.get_object()

        admission_notice = window.admission_notice

        # No admission notice has been assigned.

        if not admission_notice:

            raise NotFound(
                "Admission notice is not available."
            )

        # Validate the stored file reference.

        stored_name = admission_notice.name

        if not stored_name:

            raise NotFound(
                "Admission notice is not available."
            )

        file_path = PurePosixPath(stored_name)

        if (
            file_path.is_absolute()
            or "\\" in stored_name
            or ":" in stored_name
            or ".." in file_path.parts
            or file_path.parts[:2] != (
                "admissions",
                "notices",
            )
            or file_path.suffix.lower() != ".pdf"
        ):

            raise NotFound(
                "Admission notice is not available."
            )

        # Open the file through Django's storage backend.

        try:

            file_handle = admission_notice.storage.open(
                stored_name,
                "rb"
            )

        except (
            FileNotFoundError,
            NotADirectoryError,
            IsADirectoryError,
            SuspiciousFileOperation,
        ) as exc:

            raise NotFound(
                "Admission notice is not available."
            ) from exc

        try:

            # Verify the PDF signature before download.

            header = file_handle.read(5)

            if header != b"%PDF-":

                raise NotFound(
                    "Admission notice is not available."
                )

            file_handle.seek(0)

            # Generate a controlled download filename.

            download_name = (
                f"RCSS_Admission_Notice_{window.pk}.pdf"
            )

            response = FileResponse(
                file_handle,
                as_attachment=True,
                filename=download_name,
                content_type="application/pdf",
            )

        except Exception:

            file_handle.close()

            raise

        # Prevent content-type guessing.

        response["X-Content-Type-Options"] = "nosniff"

        # Prevent browsers and shared caches from
        # retaining potentially withdrawn notices.

        response["Cache-Control"] = "private, no-store"

        return response