package in.shamshad.InfinityShare.controller;

import in.shamshad.InfinityShare.DTO.FileMetadataDTO;
import in.shamshad.InfinityShare.document.UserCredits;
import in.shamshad.InfinityShare.service.FileMetadataService;
import in.shamshad.InfinityShare.service.UserCreditService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/files")
public class FileController {
    private final FileMetadataService fileMetadataService;
    private final UserCreditService userCreditService;

    /**
     * Resolves the actual file path on disk.
     * The stored fileLocation may be an absolute path from a different machine/directory.
     * We always resolve using just the filename against the current upload directory.
     */
    private Path resolveFilePath(String storedLocation) {
        // Extract just the filename from whatever path was stored
        String fileName = Paths.get(storedLocation).getFileName().toString();
        return Paths.get("upload").toAbsolutePath().normalize().resolve(fileName);
    }

    private ResponseEntity<Resource> buildFileResponse(String storedLocation, String originalName, String storedType) throws IOException {
        Path path = resolveFilePath(storedLocation);
        Resource resource = new UrlResource(path.toUri());

        if (!resource.exists() || !resource.isReadable()) {
            return ResponseEntity.notFound().build();
        }

        String contentType = storedType;
        if (contentType == null || contentType.isBlank()) {
            contentType = java.nio.file.Files.probeContentType(path);
        }
        if (contentType == null || contentType.isBlank()) {
            contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + originalName + "\"")
                .body(resource);
    }
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFiles(@RequestPart("files") MultipartFile[] files) throws IOException {
        Map<String, Object> response = new HashMap<>();
        List<FileMetadataDTO> list = fileMetadataService.uploadFiles(files);
        UserCredits finalCredits = userCreditService.getUserCredits();

        response.put("files", list);
        response.put("remainingCredits", finalCredits.getCredits());
        return ResponseEntity.ok(response);
    }
    @GetMapping("/my")
    public ResponseEntity<?> getFilesForCurrentUser() {
        List<FileMetadataDTO> files = fileMetadataService.getFiles();
        return ResponseEntity.ok(files);
    }
    @GetMapping("/public/{id}")
    public ResponseEntity<?> getPublicFile(@PathVariable String id) {
        FileMetadataDTO file = fileMetadataService.getPublicFile(id);
        return ResponseEntity.ok(file);
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> download(@PathVariable String id) throws IOException {
        FileMetadataDTO f = fileMetadataService.getDownloadableFile(id);
        return buildFileResponse(f.getFileLocation(), f.getName(), f.getType());
    }

    /**
     * Public download — no auth required, only works for files marked isPublic=true.
     * Used by the public share page (/file/:fileId).
     */
    @GetMapping("/public-download/{id}")
    public ResponseEntity<Resource> publicDownload(@PathVariable String id) throws IOException {
        FileMetadataDTO f = fileMetadataService.getPublicFile(id);
        return buildFileResponse(f.getFileLocation(), f.getName(), f.getType());
    }
    @DeleteMapping("/{id}")
    public ResponseEntity <? > deleteFile(@PathVariable String id) {
        fileMetadataService.deleteFile(id);
        return ResponseEntity.noContent().build();}


    @PatchMapping("/{id}/toggle-public")
    public ResponseEntity<?> togglePublic(@PathVariable String id) {
        FileMetadataDTO updatedFile = fileMetadataService.togglePublic(id);
        return ResponseEntity.ok(updatedFile);
    }
}
